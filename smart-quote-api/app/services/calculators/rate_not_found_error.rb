# frozen_string_literal: true

module Calculators
  # Raised when a mapped zone has no tariff row for the billable weight, which
  # means the rate table is incomplete. The international leg must never be
  # priced at 0, so the API answers 422 (RATE_NOT_FOUND). Mirrors the throw in
  # the frontend's carrierRateEngine.ts.
  class RateNotFoundError < StandardError
    attr_reader :carrier, :zone, :weight

    def initialize(carrier:, zone:, weight:)
      @carrier = carrier
      @zone = zone
      @weight = weight
      super("No #{carrier} rate for zone #{zone} at #{weight}kg")
    end
  end
end
