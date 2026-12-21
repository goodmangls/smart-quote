module Constants
  # Seoul pickup fee (KRW) by district group. Mirror of SEOUL_PICKUP_ZONES in
  # src/config/options.ts; shared/test-fixtures/seoul-pickup-zones.json keeps
  # the two equal. Change all three together.
  module SeoulPickup
    ZONES = [
      { districts: %w[강서 양천 마포], districts_en: %w[Gangseo Yangcheon Mapo], cost: 30_000 },
      { districts: %w[구로 금천 관악 동작 영등포],
        districts_en: %w[Guro Geumcheon Gwanak Dongjak Yeongdeungpo], cost: 35_000 },
      { districts: %w[은평 서대문 종로 중구 용산],
        districts_en: %w[Eunpyeong Seodaemun Jongno Jung-gu Yongsan], cost: 40_000 },
      { districts: %w[강남 서초 송파], districts_en: %w[Gangnam Seocho Songpa], cost: 45_000 },
      { districts: %w[동대문 성동 광진 강동],
        districts_en: %w[Dongdaemun Seongdong Gwangjin Gangdong], cost: 45_000 },
      { districts: %w[강북 도봉 노원 중랑], districts_en: %w[Gangbuk Dobong Nowon Jungnang], cost: 55_000 }
    ].freeze

    # Where a partner asks for help with a pickup (most partners are overseas and
    # may not know the exact Seoul address). The chatbot already sends pickup
    # questions to the account manager; override with PARTNER_SUPPORT_EMAIL.
    HELP_EMAIL = ENV.fetch("PARTNER_SUPPORT_EMAIL", "charlie@goodmangls.com").freeze
  end
end
