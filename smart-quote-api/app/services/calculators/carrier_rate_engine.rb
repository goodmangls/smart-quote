# frozen_string_literal: true

module Calculators
  # The international base-rate lookup shared by UpsCost, DhlCost and FedexCost.
  # Mirrors lookupCarrierRate in src/features/quote/services/carrierRateEngine.ts;
  # keep the two in step (calculation_parity_spec.rb pins them together).
  #
  # Lookup order:
  #   1. exact table at the weight rounded up to the next 0.5 kg
  #   2. per-kg range rate for the weight, billed on the weight rounded up to 1 kg
  #   3. the next heavier exact row, then the first range at or below the ceiled weight
  #   4. otherwise RateNotFoundError: a quote is never priced without its freight
  class CarrierRateEngine
    # carrier: "UPS" | "DHL" | "FEDEX"
    # zone_class: the carrier's zone calculator (UpsZone, DhlZone, FedexZone)
    # transit_label: the service name shown before the transit range
    def self.call(carrier:, zone_class:, transit_label:, billable_weight:, country:, shipping_item_type:)
      zone_info = zone_class.call(country)
      zone_key = zone_info[:rate_key]

      base = lookup(carrier: carrier, zone_key: zone_key, billable_weight: billable_weight,
                    shipping_item_type: shipping_item_type)
      war_risk = base * (Constants::Rates::WAR_RISK_SURCHARGE_RATE / 100.0)

      {
        intl_base: base,
        intl_war_risk: war_risk,
        applied_zone: zone_info[:label],
        transit_time: "#{transit_label} #{Constants::Rates.transit_range(carrier)}"
      }
    end

    def self.lookup(carrier:, zone_key:, billable_weight:, shipping_item_type:)
      tables = Calculators::RateTableResolver.call(
        carrier: carrier,
        shipping_item_type: shipping_item_type,
        billable_weight: billable_weight
      )
      lookup_weight = round_to_half(billable_weight)
      zone_rates = tables[:exact][zone_key]

      return zone_rates[lookup_weight] if zone_rates && zone_rates[lookup_weight]

      range = tables[:range].find { |r| billable_weight >= r[:min] && billable_weight <= r[:max] }
      return billable_weight.ceil * range[:rates][zone_key] if range && range[:rates][zone_key]

      if zone_rates
        found_weight = zone_rates.keys.sort.find { |w| w >= lookup_weight }
        return zone_rates[found_weight] if found_weight

        next_range = tables[:range].find { |r| r[:min] <= billable_weight.ceil }
        return billable_weight.ceil * next_range[:rates][zone_key] if next_range && next_range[:rates][zone_key]
      end

      raise RateNotFoundError.new(carrier: carrier, zone: zone_key, weight: billable_weight)
    end

    def self.round_to_half(num)
      (num * 2).ceil / 2.0
    end
  end
end
