require "rails_helper"

# The partner API picks a Seoul pickup zone from the pickup address and charges
# that zone's fee. The calculator form offers the same zones as a selector. Both
# read their own copy of the table; the shared fixture keeps them equal
# (src/config/__tests__/seoulPickupZones.test.ts asserts the TS side).
RSpec.describe Constants::SeoulPickup do
  let(:fixture) do
    JSON.parse(Rails.root.join("../shared/test-fixtures/seoul-pickup-zones.json").read)
  end

  it "matches the shared fixture" do
    expected = fixture["zones"].map do |z|
      { districts: z["districts"], districts_en: z["districtsEn"], cost: z["cost"] }
    end
    expect(described_class::ZONES).to eq(expected)
  end
end
