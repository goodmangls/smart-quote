module Calculators
  # The money math of a quote. Mirror of computeQuotePricing in
  # src/features/quote/services/quotePricing.ts — keep the two in step.
  #
  # Pure: no database, no request parsing. QuoteCalculator resolves the
  # carrier's default FSC (DB row first, then the constant) and passes it in.
  #
  # Pricing order — margin applies to the carrier base rate only, and FSC is
  # then charged on base+margin while the *cost* side charges FSC on base alone.
  # That gap is where the margin on fuel comes from, so the two must not merge.
  #
  #   1. base rate            (carrier tariff)
  #   2. + margin             base × (1 + m/100)
  #   3. + FSC                (base + margin) × fsc%
  #   4. + add-ons            packing, pickup, surcharges, carrier add-ons, duty, war risk — no margin
  #   = quote, rounded up to the nearest KRW 100
  class QuotePricing
    include Constants::Rates

    DEFAULT_MARGIN_PERCENT = 15

    # margin_percent / fsc_percent / exchange_rate are the raw request values.
    # Margin and FSC: nil takes the default, an explicit 0 is kept (as in TS).
    # Exchange rate: nil takes DEFAULT_EXCHANGE_RATE. TS also defaults a 0
    # (`||`); here a 0 would divide by zero, but QuotesController rejects
    # exchangeRate <= 0 and PartnerQuoteInput defaults a blank one, so it
    # never arrives.
    # Two decimals, the way the frontend rounds it: Math.round(m * 100) / 100.
    # Float#round(2) rounds on the decimal value instead (1.005 -> 1.01 where
    # the frontend shows 1), which made the saved profitMargin differ from the
    # displayed one for 527 of the 80,001 three-decimal margins in 0..80.
    def self.round_margin_percent(percent)
      (percent * 100).round / 100.0
    end

    def self.call(base_rate:, margin_percent:, fsc_percent:, default_fsc_percent:, exchange_rate:,
                  intl_war_risk:, packing_total:, pickup_in_seoul:, surge_cost:, carrier_add_on_total:, dest_duty:)
      safe_margin_percent = [ (margin_percent || DEFAULT_MARGIN_PERCENT).to_f, 0 ].max.clamp(0, MAX_MARGIN_PERCENT)

      base_with_margin = base_rate * (1 + safe_margin_percent / 100.0)
      margin_amount = base_with_margin - base_rate

      applied_fsc_percent = fsc_percent.nil? ? default_fsc_percent : fsc_percent.to_f
      fsc_rate = applied_fsc_percent / 100.0
      quoted_fsc = (base_with_margin * fsc_rate).round
      cost_fsc = (base_rate * fsc_rate).round

      add_on_total = packing_total + pickup_in_seoul + surge_cost + carrier_add_on_total +
                     dest_duty + intl_war_risk
      total_cost_amount = base_rate + cost_fsc + intl_war_risk + surge_cost +
                          packing_total + carrier_add_on_total + dest_duty + pickup_in_seoul

      raw_quote_amount = base_with_margin + quoted_fsc + add_on_total
      total_quote_amount = (raw_quote_amount / 100.0).ceil * 100

      {
        safe_margin_percent: safe_margin_percent,
        profit_margin: round_margin_percent(safe_margin_percent),
        margin_amount: margin_amount,
        applied_fsc_percent: applied_fsc_percent.to_f,
        fsc_rate: fsc_rate,
        quoted_fsc: quoted_fsc,
        cost_fsc: cost_fsc,
        add_on_total: add_on_total,
        total_cost_amount: total_cost_amount,
        total_quote_amount: total_quote_amount,
        total_quote_amount_usd: total_quote_amount / (exchange_rate || DEFAULT_EXCHANGE_RATE).to_f
      }
    end
  end
end
