require "rails_helper"

# Direct coverage for the three carrier rate lookups (UpsCost, DhlCost,
# FedexCost). They used to return 0 when no rate matched, so a destination added
# to a zone map without its rate row was saved with a free international leg
# while the frontend (carrierRateEngine.ts) refused to quote it.
RSpec.describe "Carrier cost calculators" do
  carriers = {
    "UPS" => [ Calculators::UpsCost, Calculators::UpsZone ],
    "DHL" => [ Calculators::DhlCost, Calculators::DhlZone ],
    "FEDEX" => [ Calculators::FedexCost, Calculators::FedexZone ]
  }

  # Document caps, the last exact row and range edges of each carrier, plus a
  # weight past the final range.
  boundary_weights = [
    0.01, 0.5, 1, 2, 2.5, 2.51, 5, 5.01, 19.99, 20, 20.01, 20.5, 20.51, 21, 30, 30.01, 30.5,
    44, 44.5, 45, 70, 70.01, 70.5, 71, 99, 99.5, 100, 299, 299.05, 299.5, 300, 499, 499.5,
    500, 999, 999.5, 1000, 99_999, 100_000
  ]

  carriers.each do |carrier, (cost, zone)|
    describe carrier do
      it "prices every mapped zone, so no published destination is refused" do
        one_country_per_zone = zone::ZONE_MAP.invert.values

        one_country_per_zone.product(%w[DOCUMENT NON_DOCUMENT], boundary_weights).each do |country, type, weight|
          base = cost.call(billable_weight: weight, country: country, shipping_item_type: type)[:intl_base]
          expect(base).to be > 0, "#{carrier} #{country} #{type} #{weight}kg priced at #{base}"
        end
      end

      it "raises when the zone has no rate row instead of pricing the leg at 0" do
        allow(Calculators::RateTableResolver).to receive(:call).and_return(
          { exact: {}, range: [ { min: 0, max: 99_999, rates: {} } ], used_document: false }
        )

        expect { cost.call(billable_weight: 12.3, country: "US") }
          .to raise_error(Calculators::RateNotFoundError) { |error|
            expect(error.carrier).to eq(carrier)
            expect(error.zone).to eq(zone.call("US")[:rate_key])
            expect(error.weight).to eq(12.3)
            expect(error.message).to include(carrier).and include("12.3")
          }
      end
    end
  end
end
