require "rails_helper"
require "json"

RSpec.describe QuoteCalculator, "Calculation Parity" do
  let(:fixtures_path) { Rails.root.join("..", "shared", "test-fixtures", "calculation-parity.json") }
  let(:fixtures) { JSON.parse(File.read(fixtures_path)) }

  fixtures_data = JSON.parse(File.read(File.expand_path("../../../shared/test-fixtures/calculation-parity.json", __dir__)))

  # Inserts the database rows behind a fixture's resolvedSurcharges, plus rows
  # that must not apply: another carrier, country or zone, inactive, expired.
  def seed_surcharges(fixture)
    rules = fixture["surchargeRules"] or return
    carrier = fixture["input"]["overseasCarrier"]
    other_country = fixture["input"]["destinationCountry"] == "IL" ? "US" : "IL"
    decoy = { name: "Decoy", charge_type: "fixed", amount: 999_999, effective_from: 1.month.ago.to_date }

    rules.each do |rule|
      Surcharge.create!(
        code: rule["code"], name: rule["name"], name_ko: rule["nameKo"], carrier: rule["carrier"],
        country_codes: rule["countryCodes"], zone: rule["zone"], charge_type: rule["chargeType"], amount: rule["amount"],
        effective_from: Date.current
      )
    end
    Surcharge.create!(**decoy, code: "X_CARRIER", carrier: carrier == "UPS" ? "DHL" : "UPS")
    Surcharge.create!(**decoy, code: "X_COUNTRY", country_codes: other_country)
    Surcharge.new(**decoy, code: "X_ZONE", zone: "Z99").save!(validate: false) # a row from before validation
    Surcharge.create!(**decoy, code: "X_INACTIVE", is_active: false)
    Surcharge.create!(**decoy, code: "X_EXPIRED", effective_to: 1.day.ago.to_date)
    SurchargeResolver.invalidate_cache!
  end

  # Every fixture carries an "expected" block asserted to the KRW here and, with
  # the same numbers, in src/features/quote/services/__tests__/calculationParity.test.ts.
  # Sharing an input file does not by itself make two implementations agree —
  # only the baked expected values do. (The historical ~5% UPS display-vs-saved
  # gap was closed 2026-08-17 when the UPS/DHL add-on mirrors landed.)
  fixtures_data["fixtures"].select { |f| f["expected"] }.each do |fixture|
    it "matches the frontend to the KRW: #{fixture['name']}" do
      seed_surcharges(fixture)
      result = QuoteCalculator.call(fixture["input"])
      expected = fixture["expected"]

      expect(result[:totalQuoteAmount]).to eq(expected["totalQuoteAmount"])
      expect(result[:totalCostAmount]).to be_within(0.0001).of(expected["totalCostAmount"])
      expect(result[:billableWeight]).to be_within(0.0001).of(expected["billableWeight"])
      expect(result[:breakdown][:intlBase]).to be_within(0.0001).of(expected["intlBase"])
      expect(result[:breakdown][:carrierAddOnTotal] || 0)
        .to be_within(0.0001).of(expected["carrierAddOnTotal"])
      expect((result[:breakdown][:carrierAddOnDetails] || []).map { |d| d[:code] }.sort)
        .to eq(expected["carrierAddOnCodes"])
      expect(result[:profitAmount]).to be_within(0.0001).of(expected.fetch("profitAmount"))
      expect(result[:profitMargin]).to eq(expected.fetch("profitMargin"))
      expect(result[:totalQuoteAmountUSD]).to be_within(0.000001).of(expected.fetch("totalQuoteAmountUSD"))
      expect(result[:breakdown][:intlSystemSurcharge]).to eq(expected["intlSystemSurcharge"] || 0)
      expect(result[:breakdown][:appliedSurcharges].map { |s| { "code" => s[:code], "appliedAmount" => s[:appliedAmount] } })
        .to eq(expected["appliedSurcharges"] || [])
      # `amount` stays the declared value (KRW or %), as on the frontend.
      expect(result[:breakdown][:appliedSurcharges].map { |s| s[:amount] })
        .to eq((fixture["input"]["resolvedSurcharges"] || []).map { |s| s["amount"] })
      expect(result[:breakdown][:intlSurge]).to eq(expected["intlSurge"]) if expected.key?("intlSurge")
    end
  end

  # The calculator page prices whatever GET /surcharges/resolve returns for the
  # carrier and country, so that list has to be the one in the fixture.
  fixtures_data["fixtures"].select { |f| f["surchargeRules"] }.each do |fixture|
    it "resolves the surcharges the frontend is given: #{fixture['name']}" do
      seed_surcharges(fixture)
      input = fixture["input"]

      resolved = SurchargeResolver.resolve(carrier: input["overseasCarrier"], country: input["destinationCountry"])

      expect(resolved.map { |s|
        {
          "code" => s[:code], "name" => s[:name], "nameKo" => s[:name_ko],
          "chargeType" => s[:charge_type], "amount" => s[:amount], "sourceUrl" => s[:source_url]
        }
      }).to eq(input["resolvedSurcharges"])
    end
  end

  fixtures_data["fixtures"].each do |fixture|
    context fixture["name"] do
      let(:result) { QuoteCalculator.call(fixture["input"]) }

      before { seed_surcharges(fixture) }

      it "produces valid output" do
        expect(result[:totalCostAmount]).to be >= 0
        expect(result[:totalQuoteAmount]).to be >= 0
        expect(result[:carrier]).to be_present
        expect(result[:breakdown]).to be_present
        expect(result[:breakdown][:totalCost]).to eq(result[:totalCostAmount])
      end

      it "includes all breakdown fields" do
        %i[
          packingMaterial packingLabor packingFumigation handlingFees
          pickupInSeoul intlBase intlFsc intlWarRisk intlSurge
          destDuty totalCost
        ].each do |field|
          expect(result[:breakdown]).to have_key(field), "Missing breakdown field: #{field}"
          expect(result[:breakdown][field]).to be_a(Numeric)
        end
      end
    end
  end

  context "specific field checks" do
    it "includes pickupInSeoulCost in totalCostAmount" do
      fixture = fixtures_data["fixtures"].find { |f| f["name"] == "dhl_eu_with_pickup" }
      result = QuoteCalculator.call(fixture["input"])

      expect(result[:breakdown][:pickupInSeoul]).to eq(50_000)
      expect(result[:totalCostAmount]).to be > 50_000
    end

    it "includes manualSurgeCost in breakdown.intlSurge" do
      fixture = fixtures_data["fixtures"].find { |f| f["name"] == "ups_us_ddp_full_options" }
      result = QuoteCalculator.call(fixture["input"])

      expect(result[:breakdown][:intlSurge]).to eq(35_000)
    end

    it "handling fee is always 0 (no auto handling fee)" do
      fixture = fixtures_data["fixtures"].find { |f| f["name"] == "basic_ups_us_wooden_box" }
      result = QuoteCalculator.call(fixture["input"])

      expect(result[:breakdown][:handlingFees]).to eq(0)
    end

    it "zeroes fumigation when manualPackingCost overrides Packing & Docs" do
      fixture = fixtures_data["fixtures"].find { |f| f["name"] == "ups_jp_manual_packing" }
      result = QuoteCalculator.call(fixture["input"])

      expect(result[:breakdown][:handlingFees]).to eq(0)
      expect(result[:breakdown][:packingFumigation]).to eq(0)
    end

    it "returns carrier field in result" do
      fixture = fixtures_data["fixtures"].find { |f| f["name"] == "basic_ups_us_wooden_box" }
      result = QuoteCalculator.call(fixture["input"])

      expect(result[:carrier]).to eq("UPS")
    end
  end
end
