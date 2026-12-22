# frozen_string_literal: true

module Calculators
  # UPS international base rate. The lookup itself lives in CarrierRateEngine,
  # shared with the other carriers like carrierRateEngine.ts on the frontend.
  class UpsCost
    def self.call(billable_weight:, country:, shipping_item_type: "NON_DOCUMENT")
      CarrierRateEngine.call(
        carrier: "UPS",
        zone_class: Calculators::UpsZone,
        transit_label: "UPS",
        billable_weight: billable_weight,
        country: country,
        shipping_item_type: shipping_item_type
      )
    end
  end
end
