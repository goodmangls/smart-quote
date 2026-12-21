# frozen_string_literal: true

require "rails_helper"

RSpec.describe Surcharge do
  def build_surcharge(**attrs)
    described_class.new(code: "T", name: "T", charge_type: "fixed", amount: 1, effective_from: Date.current, **attrs)
  end

  # Rows saved before zones were validated, with whatever text they held.
  def legacy_surcharge(**attrs)
    build_surcharge(**attrs).tap { |s| s.save!(validate: false) }
  end

  describe "#matches_zone?" do
    it "matches a carrier's zone by rate key, whatever label the quote shows" do
      surcharge = build_surcharge(carrier: "DHL", zone: "Z1")

      expect(surcharge.matches_zone?("Z1")).to be(true)
      expect(surcharge.matches_zone?("Z1/Asia")).to be(true)
      expect(surcharge.matches_zone?("Z1/Asia (S.China=CN)")).to be(true)
      expect(surcharge.matches_zone?("Z2/Japan")).to be(false)
    end

    it "accepts a comma-separated list" do
      surcharge = build_surcharge(carrier: "UPS", zone: "Z1,Z2")

      expect(surcharge.matches_zone?("Z1/Asia")).to be(true)
      expect(surcharge.matches_zone?("Z2/JP-VN")).to be(true)
      expect(surcharge.matches_zone?("Z10/HK+S.China")).to be(false)
    end

    it "applies everywhere when the zone is nil or blank" do
      expect(build_surcharge(zone: nil).matches_zone?("Z5")).to be(true)
      expect(build_surcharge(zone: "").matches_zone?("Z5")).to be(true)
    end

    it "does not match a destination without a zone" do
      expect(build_surcharge(carrier: "UPS", zone: "Z5").matches_zone?("")).to be(false)
    end

    it "reads an old carrier rule stored as a label by its rate key" do
      surcharge = legacy_surcharge(carrier: "DHL", zone: "Z1/Asia")

      expect(surcharge.matches_zone?("Z1/Asia (S.China=CN)")).to be(true)
      expect(surcharge.matches_zone?("Z1")).to be(true)
    end

    # Zone numbers differ by carrier: Z2 is Japan for DHL, Japan and Vietnam for UPS.
    it "keeps an old carrier-less label rule to that exact label" do
      surcharge = legacy_surcharge(zone: "Z2/Japan")

      expect(surcharge.matches_zone?("Z2/Japan")).to be(true)
      expect(surcharge.matches_zone?("Z2/JP-VN")).to be(false)
    end

    # Before zones were validated a carrier-less rule matched only its exact text.
    # Reading "Z2" by key would add it to DHL Japan and UPS Japan-Vietnam at once.
    it "keeps an old carrier-less key rule to that exact value" do
      surcharge = legacy_surcharge(zone: "Z2")

      expect(surcharge.matches_zone?("Z2")).to be(true)
      expect(surcharge.matches_zone?("Z2/Japan")).to be(false)
      expect(surcharge.matches_zone?("Z2/JP-VN")).to be(false)
    end

    it "compares an old carrier-less rule as typed, without case folding or splitting" do
      expect(legacy_surcharge(code: "LOWER", zone: "z2/japan").matches_zone?("Z2/Japan")).to be(false)
      expect(legacy_surcharge(code: "LIST", zone: "Z2,Z3").matches_zone?("Z2")).to be(false)
      expect(legacy_surcharge(code: "EXACT", zone: "Z2/Japan").matches_zone?("Z2/Japan")).to be(true)
    end
  end

  describe "zone validation" do
    it "stores the zone as the carrier's rate keys" do
      surcharge = build_surcharge(carrier: "DHL", zone: " z1/Asia , Z2 ,z2")

      expect(surcharge).to be_valid
      expect(surcharge.zone).to eq("Z1,Z2")
    end

    it "rejects a zone the carrier does not have and names it" do
      surcharge = build_surcharge(carrier: "UPS", zone: "Z5,Z99")

      expect(surcharge).not_to be_valid
      expect(surcharge.errors.full_messages.join).to include("Z99")
    end

    it "needs a carrier, because zone numbers differ by carrier" do
      surcharge = build_surcharge(zone: "Z5")

      expect(surcharge).not_to be_valid
      expect(surcharge.errors[:carrier]).to be_present
    end

    it "rejects a zone without any zone key and never reads it as every zone" do
      [ ",", " , ", "/Asia" ].each_with_index do |zone, i|
        expect(build_surcharge(carrier: "UPS", zone: zone)).not_to be_valid
        expect(legacy_surcharge(code: "L#{i}", zone: zone).matches_zone?("Z5/Americas")).to be(false)
      end
      expect(build_surcharge(zone: "")).to be_valid
    end

    it "rejects a malformed entry beside a valid one instead of dropping it" do
      surcharge = build_surcharge(carrier: "UPS", zone: "Z5,/Asia")

      expect(surcharge).not_to be_valid
      expect(surcharge.zone).to eq("Z5,/Asia")
      expect(surcharge.errors.full_messages.join).to include("/ASIA")
    end

    it "checks an old rule again when it is reactivated" do
      surcharge = legacy_surcharge(zone: "Z2", is_active: false)

      surcharge.is_active = true
      expect(surcharge).not_to be_valid
      expect(surcharge.errors[:carrier]).to be_present
    end

    it "still lets an old rule with an unusable zone be deactivated" do
      surcharge = legacy_surcharge(zone: ",")

      expect { surcharge.update!(is_active: false) }.not_to raise_error
    end

    it "rejects a list longer than the column instead of failing in the database" do
      surcharge = build_surcharge(carrier: "UPS", zone: "Z1,Z2,Z3,Z4")

      expect(surcharge).not_to be_valid
      expect(surcharge.errors[:zone]).to be_present
    end
  end

  it "matches country codes typed in lower case" do
    expect(build_surcharge(country_codes: "il, ua").matches_country?("IL")).to be(true)
  end

  describe "FedEx rules" do
    it "accepts FedEx as a carrier" do
      expect(build_surcharge(carrier: "FEDEX")).to be_valid
    end

    it "stores FedEx letter zones as rate keys and matches the zone label" do
      surcharge = build_surcharge(carrier: "FEDEX", zone: " p/Japan , F")
      surcharge.validate

      expect(surcharge.zone).to eq("P,F")
      expect(surcharge.matches_zone?("P/Japan")).to be(true)
      expect(surcharge.matches_zone?("F/US-CA-MX")).to be(true)
      expect(surcharge.matches_zone?("Y/Singapore")).to be(false)
    end

    it "rejects a UPS or DHL zone number on a FedEx rule" do
      surcharge = build_surcharge(carrier: "FEDEX", zone: "Z1")

      expect(surcharge).not_to be_valid
      expect(surcharge.errors[:zone].join).to include("Z1 is not a FEDEX zone")
    end
  end
end
