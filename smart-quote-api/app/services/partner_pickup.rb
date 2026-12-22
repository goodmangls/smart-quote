# frozen_string_literal: true

# Pickup on a partner quote: whether it is charged, how much, and the English
# notice that goes back to the partner (most partners are overseas).
#
# Pickup is a Seoul-origin service. It is charged only when the partner asked
# for it (terms.pickup_required) AND origin.city is Seoul. The fee is ours, not
# the partner's: SeoulPickupZone prices it by the district in the pickup
# address, or at the lowest Seoul rate when no district can be read. A
# pickup_cost the partner sends is not used, as with margin_percent.
class PartnerPickup
  SEOUL_CITY_NAMES = %w[seoul 서울 서울시 서울특별시].freeze

  def initialize(api_params)
    @api = api_params || {}
  end

  # KRW, fed to the calculator as pickupInSeoulCost.
  def cost
    charged? ? zone[:cost] : 0
  end

  # The partner-facing "pickup" block. amount_krw is what the saved quote was
  # actually charged, so the notice cannot disagree with the total.
  def notice(amount_krw:, exchange_rate:)
    amount_usd = exchange_rate.to_f.positive? ? (amount_krw.to_f / exchange_rate.to_f).round(2) : 0.0
    base = { included: charged?, amount_usd: charged? ? amount_usd : 0.0, basis: nil, district: nil }
    base.merge(details)
  end

  private

  def details
    if charged? && zone[:matched]
      { basis: "district", district: zone[:district],
        message: "A pickup in #{district_label} (Seoul) is included in the total.", help_contact: nil }
    elsif charged?
      { basis: "lowest_seoul_rate",
        message: "A Seoul pickup is included in the total at our lowest Seoul pickup rate, because we could " \
                 "not find the district in the pickup address. The fee may change once we know where to " \
                 "collect the goods. Please include the district in origin.address (for example " \
                 "\"Gangnam-gu\"). If you do not have the exact pickup address yet, contact us at " \
                 "#{help_email} and we will be glad to help.",
        help_contact: help_email }
    elsif seoul_origin?
      { message: "This shipment departs from Seoul, and no pickup is included. If you would like us to " \
                 "collect the goods, send terms.pickup_required: true with the pickup address, including " \
                 "the district (for example \"Gangnam-gu\"). Not sure of the address? Contact us at " \
                 "#{help_email} and we will be glad to help.",
        help_contact: help_email }
    elsif requested?
      { message: "Pickup is available from Seoul only, so no pickup fee is included for this origin. " \
                 "Please contact us at #{help_email} and we will help you arrange the shipment.",
        help_contact: help_email }
    else
      { message: nil, help_contact: nil }
    end
  end

  def charged?
    requested? && seoul_origin?
  end

  def requested?
    ActiveModel::Type::Boolean.new.cast(@api.dig("terms", "pickup_required")) == true
  end

  def seoul_origin?
    city = @api.dig("origin", "city").to_s.strip.downcase.delete_suffix(" city")
    SEOUL_CITY_NAMES.include?(city)
  end

  def zone
    @zone ||= SeoulPickupZone.resolve(
      @api.dig("origin", "address"),
      @api.dig("origin", "location_note"),
      @api.dig("origin", "city")
    )
  end

  # "Jung-gu" already carries its -gu; the others are stored without it.
  def district_label
    zone[:district].end_with?("-gu") ? zone[:district] : "#{zone[:district]}-gu"
  end

  def help_email
    Constants::SeoulPickup::HELP_EMAIL
  end
end
