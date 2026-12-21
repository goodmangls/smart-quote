require "rails_helper"

# Pickup rules and the English notice shown to partners (most are overseas).
# Pickup is a Seoul-only service, priced by the pickup district; when we cannot
# read the district, or a Seoul shipment asks for no pickup, the notice tells the
# partner what to send and how to reach us for help.
RSpec.describe PartnerPickup do
  def pickup(origin: { "city" => "Seoul" }, terms: { "pickup_required" => true })
    described_class.new("origin" => origin, "terms" => terms)
  end

  let(:help) { Constants::SeoulPickup::HELP_EMAIL }

  it "offers the company contact address by default" do
    skip "PARTNER_SUPPORT_EMAIL overrides the default here" if ENV["PARTNER_SUPPORT_EMAIL"]
    expect(help).to eq("info@ksways.co")
  end

  describe "#cost" do
    it "is the zone fee for the district in the pickup address" do
      expect(pickup(origin: { "city" => "Seoul", "address" => "Gangnam-gu" }).cost).to eq(45_000)
    end

    it "is the lowest Seoul fee when no district can be read" do
      expect(pickup.cost).to eq(30_000)
    end

    it "is zero outside Seoul or without a pickup request" do
      expect(pickup(origin: { "city" => "Busan", "address" => "Gangnam-gu" }).cost).to eq(0)
      expect(pickup(terms: { "pickup_required" => false }).cost).to eq(0)
      expect(pickup(terms: { "pickup_required" => "false" }).cost).to eq(0)
    end
  end

  describe "#notice" do
    it "names the district when it priced the pickup by it" do
      notice = pickup(origin: { "city" => "Seoul", "address" => "152 Teheran-ro, Gangnam-gu" })
                 .notice(amount_krw: 45_000, exchange_rate: 1500)

      expect(notice).to include(included: true, amount_usd: 30.0, basis: "district", district: "Gangnam")
      expect(notice[:message]).to include("Gangnam-gu")
      expect(notice[:help_contact]).to be_nil
    end

    it "asks for the district and offers help when it used the lowest fee" do
      notice = pickup.notice(amount_krw: 30_000, exchange_rate: 1500)

      expect(notice).to include(included: true, amount_usd: 20.0, basis: "lowest_seoul_rate", district: nil,
                                help_contact: help)
      expect(notice[:message]).to include("lowest Seoul pickup rate", "district", "Gangnam-gu", help)
    end

    it "tells a Seoul shipment without a pickup request how to add one, and offers help" do
      notice = pickup(terms: {}).notice(amount_krw: 0, exchange_rate: 1500)

      expect(notice).to include(included: false, amount_usd: 0.0, help_contact: help)
      expect(notice[:message]).to include("departs from Seoul", "pickup_required", help)
    end

    it "explains that pickup is Seoul-only when another origin asks for it" do
      notice = pickup(origin: { "city" => "Busan" }).notice(amount_krw: 0, exchange_rate: 1500)

      expect(notice).to include(included: false, help_contact: help)
      expect(notice[:message]).to include("Seoul only", help)
    end

    it "says nothing when the origin is not Seoul and no pickup was asked for" do
      notice = pickup(origin: { "city" => "Busan" }, terms: {}).notice(amount_krw: 0, exchange_rate: 1500)

      expect(notice).to eq(included: false, amount_usd: 0.0, basis: nil, district: nil, message: nil, help_contact: nil)
    end

    it "writes every message in plain English" do
      notices = [
        pickup.notice(amount_krw: 30_000, exchange_rate: 1500),
        pickup(terms: {}).notice(amount_krw: 0, exchange_rate: 1500),
        pickup(origin: { "city" => "Busan" }).notice(amount_krw: 0, exchange_rate: 1500),
        pickup(origin: { "city" => "Seoul", "address" => "Mapo-gu" }).notice(amount_krw: 30_000, exchange_rate: 1500)
      ]
      notices.each { |n| expect(n[:message]).to match(/\A[\x20-\x7E]+\z/) }
    end
  end
end
