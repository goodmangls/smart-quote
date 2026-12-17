# frozen_string_literal: true

module Calculators
  # FEDEX international base rate. The lookup itself lives in CarrierRateEngine,
  # shared with the other carriers like carrierRateEngine.ts on the frontend.
  class FedexCost
    def self.call(billable_weight:, country:, shipping_item_type: "NON_DOCUMENT")
      CarrierRateEngine.call(
        carrier: "FEDEX",
        zone_class: Calculators::FedexZone,
        transit_label: "FedEx IP",
        billable_weight: billable_weight,
        country: country,
        shipping_item_type: shipping_item_type
      )
    end
  end
end
