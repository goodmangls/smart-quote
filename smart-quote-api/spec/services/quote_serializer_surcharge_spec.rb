# frozen_string_literal: true

require "rails_helper"

RSpec.describe QuoteSerializer, "surchargeStale" do
  let!(:rule) do
    Surcharge.create!(code: "EBS", name: "EBS", carrier: "UPS", zone: "Z5", charge_type: "rate", amount: 12.5,
                      effective_from: Date.current)
  end
  let(:input) do
    JSON.parse(File.read(Rails.root.join("..", "shared", "test-fixtures", "calculation-parity.json")))["fixtures"]
        .find { |f| f["name"] == "ups_us_system_surcharge_half_won" }["input"]
  end

  before { SurchargeResolver.invalidate_cache! }

  def saved_quote
    result = QuoteCalculator.call(input)
    expect(result[:breakdown][:appliedSurcharges].size).to eq(1)
    create(:quote, overseas_carrier: "UPS", destination_country: "US",
                   applied_zone: result[:appliedZone], breakdown: result[:breakdown]).reload
  end

  def stale?(quote)
    SurchargeResolver.invalidate_cache!
    described_class.summary(quote)[:surchargeStale]
  end

  it "stores the declared rate and the billed KRW under the frontend's names" do
    stored = saved_quote.breakdown["appliedSurcharges"].first

    expect(stored["amount"]).to eq(12.5)
    expect(stored["appliedAmount"]).to eq(82_337)
  end

  it "is fresh while the surcharge is unchanged" do
    expect(stale?(saved_quote)).to be(false)
  end

  it "is stale once the amount changes" do
    quote = saved_quote
    rule.update!(amount: 13)

    expect(stale?(quote)).to be(true)
  end

  it "is stale once the surcharge is withdrawn" do
    quote = saved_quote
    rule.update!(is_active: false)

    expect(stale?(quote)).to be(true)
  end

  it "is stale when a quote saved without surcharges would now get one" do
    quote = saved_quote
    quote.update!(breakdown: quote.breakdown.merge("appliedSurcharges" => []))

    expect(stale?(quote)).to be(true)
    rule.update!(is_active: false)
    expect(stale?(quote)).to be(false)
  end

  it "stays quiet for quotes that never recorded their surcharges" do
    quote = saved_quote
    quote.update!(breakdown: quote.breakdown.except("appliedSurcharges"))

    expect(stale?(quote)).to be(false)
  end

  it "compares quotes saved before appliedAmount existed by their billed amount" do
    quote = saved_quote
    legacy = quote.breakdown["appliedSurcharges"].map { |s| s.except("appliedAmount").merge("amount" => 82_337) }
    quote.update!(breakdown: quote.breakdown.merge("appliedSurcharges" => legacy))

    expect(stale?(quote)).to be(false)
    rule.update!(amount: 13)
    expect(stale?(quote)).to be(true)
  end
end
