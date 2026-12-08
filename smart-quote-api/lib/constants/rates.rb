module Constants
  module Rates
    # Unit: KRW
    FUMIGATION_FEE = 30000
    WAR_RISK_SURCHARGE_RATE = 0  # DEC-006: War risk surcharge removed
    PACKING_MATERIAL_BASE_COST = 15000
    PACKING_LABOR_UNIT_COST = 50000
    DEFAULT_EXCHANGE_RATE = 1300 # 적용 기준환율 (2026-11-24 확인)

    # Promised transit in business days ([min, max]). Shown on screen, saved with
    # the quote, and printed on the PDF / share link — one value everywhere.
    # Contract: shared/test-fixtures/transit-days.json (mirrored in
    # src/config/carrier_metadata.ts; spec/lib/transit_days_parity_spec.rb).
    TRANSIT_DAYS = {
      "UPS" => [ 2, 4 ],
      "DHL" => [ 2, 4 ],
      "FEDEX" => [ 2, 4 ]
    }.freeze

    def self.transit_range(carrier)
      min, max = TRANSIT_DAYS.fetch(carrier)
      "#{min}-#{max} Business Days"
    end

    # ============================================================
    # FSC 주간 업데이트 — 변경 시 아래 두 파일을 반드시 함께 수정
    #   1. smart-quote-api/lib/constants/rates.rb  ← 이 파일 (백엔드)
    #   2. src/config/rates.ts (프론트엔드)
    #
    # UPS FSC : 매주 월요일 업데이트
    #   출처: https://www.ups.com/kr/ko/support/shipping-support/shipping-costs-rates/fuel-surcharges.page
    # DHL FSC : 매월 1일 업데이트
    #   출처: https://mydhl.express.dhl/kr/ko/ship/surcharges.html#/fuel_surcharge
    # FedEx FSC : 주간 업데이트 (EMAX 공지)
    # ============================================================
    DEFAULT_FSC_PERCENT = 44.00 # UPS FSC, effective 2026-12-07
    DEFAULT_FSC_PERCENT_DHL = 45.75 # DHL FSC, effective 2026-12-07
    DEFAULT_FSC_PERCENT_FEDEX = 43.25 # FedEx FSC, effective 2026-12-07
    # Two intentional margin ceilings:
    #   MAX_MARGIN_PERCENT      — clamp for ad-hoc marginPercent supplied on a
    #                             quote request (admin manual override headroom)
    #   MAX_RULE_MARGIN_PERCENT — cap for stored MarginRule rows (automatic,
    #                             standing rules stay conservative)
    MAX_MARGIN_PERCENT = 80
    MAX_RULE_MARGIN_PERCENT = 50
    UPS_FSC_URL = "https://www.ups.com/kr/ko/support/shipping-support/shipping-costs-rates/fuel-surcharges.page"
    UPS_RATES_HUB_URL = "https://www.ups.com/kr/ko/support/shipping-support/shipping-costs-rates"
    FEDEX_FSC_URL = "https://www.fedex.com/ko-kr/shipping/surcharges.html"
  end
end
