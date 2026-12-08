# frozen_string_literal: true

require "rails_helper"
require "json"

# The promised transit range must be the same on screen and in the saved quote.
# The frontend asserts src/config/carrier_metadata.ts and rates.ts against the
# same fixture (src/config/__tests__/transitDays.test.ts). Before 2026-11-30 the
# saved DHL quote read "3-7 Days" while the screen showed 2-4.
RSpec.describe "carrier transit days parity" do
  fixture_path = Rails.root.join("..", "shared", "test-fixtures", "transit-days.json")
  fixture = JSON.parse(File.read(fixture_path)).except("_comment")

  it "Constants::Rates::TRANSIT_DAYS matches the shared fixture" do
    expected = fixture.transform_values { |v| [ v["min"], v["max"] ] }
    expect(Constants::Rates::TRANSIT_DAYS).to eq(expected)
  end

  {
    "UPS" => -> { Calculators::UpsCost.call(billable_weight: 5.0, country: "US") },
    "DHL" => -> { Calculators::DhlCost.call(billable_weight: 5.0, country: "US") },
    "FEDEX" => -> { Calculators::FedexCost.call(billable_weight: 5.0, country: "US") }
  }.each do |carrier, calculate|
    it "#{carrier} saves the fixture range as its transit time" do
      range = fixture.fetch(carrier)
      expect(calculate.call[:transit_time]).to include("#{range['min']}-#{range['max']} Business Days")
    end
  end
end
