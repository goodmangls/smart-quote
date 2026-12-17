# frozen_string_literal: true

require "rails_helper"

RSpec.describe Surcharge do
  def build_surcharge(**attrs)
    described_class.new(code: "T", name: "T", charge_type: "fixed", amount: 1, effective_from: Date.current, **attrs)
  end

  describe "#matches_zone?" do
    it "matches the rate key and the quote's zone label alike" do
      surcharge = build_surcharge(zone: "Z5")

      expect(surcharge.matches_zone?("Z5")).to be(true)
      expect(surcharge.matches_zone?("Z5/Americas")).to be(true)
      expect(surcharge.matches_zone?("Z6/W.Europe")).to be(false)
    end

    it "accepts the comma-separated list the admin form suggests" do
      surcharge = build_surcharge(zone: "z1, Z2")

      expect(surcharge.matches_zone?("Z1/Asia")).to be(true)
      expect(surcharge.matches_zone?("Z2/Japan")).to be(true)
      expect(surcharge.matches_zone?("Z10/HK+S.China")).to be(false)
    end

    it "applies everywhere when the zone is nil or blank" do
      expect(build_surcharge(zone: nil).matches_zone?("Z5")).to be(true)
      expect(build_surcharge(zone: "").matches_zone?("Z5")).to be(true)
    end

    # Zone numbers differ by carrier: Z2 is Japan for DHL, Japan and Vietnam for UPS.
    it "matches a rule stored as a full label only on that exact label" do
      surcharge = build_surcharge(zone: "Z2/Japan")

      expect(surcharge.matches_zone?("Z2/Japan")).to be(true)
      expect(surcharge.matches_zone?("Z2/JP-VN")).to be(false)
    end

    it "does not match a destination without a zone" do
      expect(build_surcharge(zone: "Z5").matches_zone?("")).to be(false)
    end
  end

  it "matches country codes typed in lower case" do
    expect(build_surcharge(country_codes: "il, ua").matches_country?("IL")).to be(true)
  end

  it "rejects a zone without any zone key and never reads it as every zone" do
    [ ",", " , ", "/Asia" ].each do |zone|
      surcharge = build_surcharge(zone: zone)

      expect(surcharge).not_to be_valid
      expect(surcharge.matches_zone?("Z5/Americas")).to be(false)
    end
    expect(build_surcharge(zone: "")).to be_valid
  end

  it "still lets an old rule with an unusable zone be deactivated" do
    surcharge = build_surcharge(zone: ",")
    surcharge.save!(validate: false)

    expect { surcharge.update!(is_active: false) }.not_to raise_error
  end

  it "rejects a zone list longer than the column instead of failing in the database" do
    surcharge = build_surcharge(zone: "Z1,Z2,Z3,Z4")

    expect(surcharge).not_to be_valid
    expect(surcharge.errors[:zone]).to be_present
  end
end
