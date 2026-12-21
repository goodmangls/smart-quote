class Surcharge < ApplicationRecord
  CHARGE_TYPES = %w[fixed rate].freeze
  # Every carrier the calculator quotes. FedEx joined on 2026-12-21; before that
  # a FedEx-only rule could not be saved and "All Carriers" was the only way.
  CARRIERS = %w[UPS DHL FEDEX].freeze

  validates :code, presence: true, uniqueness: true, length: { maximum: 50 }
  validates :name, presence: true, length: { maximum: 100 }
  validates :charge_type, presence: true, inclusion: { in: CHARGE_TYPES }
  validates :amount, presence: true, numericality: { greater_than_or_equal_to: 0 }
  validates :carrier, inclusion: { in: CARRIERS }, allow_nil: true
  validates :effective_from, presence: true
  # The column is varchar(10); without this a longer list fails in the database.
  validates :zone, length: { maximum: 10 }

  before_validation :store_zone_as_rate_keys, if: :zone_rule_changed?
  validate :effective_date_consistency
  # Only on change, so an old row with an unusable zone can still be deactivated.
  validate :zone_names_carrier_zones, if: :zone_rule_changed?

  scope :active, -> { where(is_active: true) }
  scope :currently_effective, -> {
    today = Date.current
    where("effective_from <= ?", today)
      .where("effective_to IS NULL OR effective_to >= ?", today)
  }
  scope :for_carrier, ->(carrier) {
    where("carrier IS NULL OR carrier = ?", carrier)
  }
  scope :by_code, -> { order(:code) }

  # Returns comma-separated country_codes as an array
  def country_codes_array
    (country_codes || "").split(",").map { |code| code.strip.upcase }.reject(&:empty?)
  end

  # Check if this surcharge matches a given country
  def matches_country?(country)
    codes = country_codes_array
    codes.empty? || codes.include?(country)
  end

  # Check if this surcharge matches a given zone label ("Z5/Americas") or rate
  # key ("Z5"). The rule is a comma-separated list; only a blank one means every
  # zone. A rule with a carrier is read by rate key, so "Z1" also matches DHL's
  # "Z1/Asia (S.China=CN)". An old carrier-less rule matches its text exactly as
  # typed, with no case folding or list splitting, as it did before zones were
  # validated, because zone numbers differ by carrier (Z2 is Japan for DHL,
  # Japan and Vietnam for UPS).
  def matches_zone?(zone)
    return true if self.zone.blank?
    return self.zone == zone.to_s if carrier.blank?

    key = zone_key(zone.to_s.strip.upcase)
    zone_entries.any? { |entry| zone_key(entry) == key }
  end

  # Set when an inactive row is reused for a re-added code, so it is checked like
  # a new rule even when no zone, carrier or status value changes.
  attr_accessor :revived

  private

  # Also on reactivation or revival: such a row already holds its old zone and
  # carrier, so it must pass the same check as a new rule. Deactivating skips it.
  def zone_rule_changed?
    revived || will_save_change_to_zone? || will_save_change_to_carrier? ||
      (is_active? && will_save_change_to_is_active?)
  end

  # Entries with text but no zone key, such as "/Asia". Empty pieces from a
  # stray comma ("Z5,") are ignored.
  def malformed_zone_entries
    zone.to_s.split(",").map { |entry| entry.strip.upcase }
        .reject(&:empty?).select { |entry| zone_key(entry).empty? }
  end

  def carrier_zone_keys
    calculator = SurchargeResolver::ZONE_CALCULATORS[carrier]
    calculator ? calculator::ZONE_LABELS.keys : []
  end

  # "z1/Asia, Z2" is stored as "Z1,Z2", the keys the rate tables use. A zone with
  # no usable entry is left as typed, so validation rejects it instead of it
  # becoming blank, which would mean every zone.
  def store_zone_as_rate_keys
    return if zone.blank? || carrier.blank? || zone_entries.empty? || malformed_zone_entries.any?

    self.zone = zone_entries.map { |entry| zone_key(entry) }.uniq.join(",")
  end

  def zone_entries
    zone.to_s.split(",").map { |entry| entry.strip.upcase }.reject { |entry| zone_key(entry).empty? }
  end

  def zone_key(zone)
    zone.split("/").first.to_s
  end

  def zone_names_carrier_zones
    return if zone.blank?
    return errors.add(:zone, "must name at least one zone or be empty") if zone_entries.empty?
    malformed = malformed_zone_entries
    return errors.add(:zone, "#{malformed.join(', ')} names no zone") if malformed.any?
    # Zone numbers differ by carrier, so a zone means nothing without one.
    return errors.add(:carrier, "is required when a zone is set") if carrier.blank?

    unknown = zone_entries.map { |entry| zone_key(entry) } - carrier_zone_keys
    errors.add(:zone, "#{unknown.join(', ')} is not a #{carrier} zone") if unknown.any?
  end

  def effective_date_consistency
    return unless effective_from && effective_to
    errors.add(:effective_to, "must be after effective_from") if effective_to < effective_from
  end
end
