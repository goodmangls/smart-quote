# frozen_string_literal: true

require "rails_helper"

RSpec.describe AddonRateResolver do
  before { Rails.cache.clear }

  # Until 2026-12-21 the list held UPS and DHL only, so an edited FedEx rate
  # kept being served from the cache for up to five minutes.
  it "clears the cached rates of every carrier, FedEx included" do
    %w[UPS DHL FEDEX].each { |carrier| described_class.resolve(carrier: carrier) }

    described_class.invalidate_cache!

    %w[UPS DHL FEDEX].each do |carrier|
      expect(Rails.cache.exist?("#{described_class::CACHE_KEY}_#{carrier}")).to be(false), carrier
    end
  end
end
