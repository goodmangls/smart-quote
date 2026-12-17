require "rails_helper"

# Same rules as src/features/quote/services/quotePricing.test.ts, checked on the
# pure function. QuoteCalculator-level parity lives in calculation_parity_spec.rb.
RSpec.describe Calculators::QuotePricing do
  let(:args) do
    {
      base_rate: 100_000, margin_percent: 15, fsc_percent: 30, default_fsc_percent: 44,
      exchange_rate: 1400, intl_war_risk: 0, packing_total: 0, pickup_in_seoul: 0,
      surge_cost: 0, carrier_add_on_total: 0, dest_duty: 0
    }
  end

  def price(**overrides) = described_class.call(**args, **overrides)

  describe "margin" do
    it "marks up the base rate only" do
      expect(price[:margin_amount]).to be_within(0.0001).of(15_000)
    end

    it "defaults to 15 when omitted and keeps an explicit 0" do
      expect(price(margin_percent: nil)[:safe_margin_percent]).to eq(15)
      expect(price(margin_percent: 0)[:safe_margin_percent]).to eq(0)
    end

    it "clamps to 0..MAX_MARGIN_PERCENT" do
      expect(price(margin_percent: -5)[:safe_margin_percent]).to eq(0)
      expect(price(margin_percent: 95)[:safe_margin_percent]).to eq(Constants::Rates::MAX_MARGIN_PERCENT)
    end
  end

  describe "profit_margin" do
    # Math.round(m * 100) / 100 on the frontend; Float#round(2) gave 1.01 for 1.005.
    it "rounds to two decimals the way the frontend does" do
      expect(price(margin_percent: 1.005)[:profit_margin]).to eq(1.0)
      expect(price(margin_percent: 1.015)[:profit_margin]).to eq(1.01)
      expect(price(margin_percent: 0.145)[:profit_margin]).to eq(0.14)
      expect(price(margin_percent: 33.333)[:profit_margin]).to eq(33.33)
    end
  end

  describe "FSC" do
    it "uses the default only when the request omits it" do
      expect(price(fsc_percent: nil)[:applied_fsc_percent]).to eq(44.0)
      expect(price(fsc_percent: 0)[:applied_fsc_percent]).to eq(0.0)
    end

    it "bills FSC on base + margin but costs it on base alone" do
      result = price
      expect(result[:quoted_fsc]).to eq(34_500)
      expect(result[:cost_fsc]).to eq(30_000)
    end
  end

  describe "totals" do
    it "excludes the margin from cost and rounds the quote up to KRW 100" do
      result = price(pickup_in_seoul: 1, dest_duty: 10)
      expect(result[:total_cost_amount]).to eq(130_011)
      expect(result[:total_quote_amount]).to eq(149_600) # 115_000 + 34_500 + 11 = 149_511
    end

    it "converts with the request rate, else the default" do
      expect(price[:total_quote_amount_usd]).to be_within(1e-9).of(149_500 / 1400.0)
      expect(price(exchange_rate: nil)[:total_quote_amount_usd])
        .to be_within(1e-9).of(149_500 / Constants::Rates::DEFAULT_EXCHANGE_RATE.to_f)
    end
  end
end
