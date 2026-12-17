# frozen_string_literal: true

module Calculators
  # DHL international base rate. The lookup itself lives in CarrierRateEngine,
  # shared with the other carriers like carrierRateEngine.ts on the frontend.
  class DhlCost
    def self.call(billable_weight:, country:, shipping_item_type: "NON_DOCUMENT")
      CarrierRateEngine.call(
        carrier: "DHL",
        zone_class: Calculators::DhlZone,
        transit_label: "DHL Express",
        billable_weight: billable_weight,
        country: country,
        shipping_item_type: shipping_item_type
      )
    end
  end
end
