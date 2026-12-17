class Surcharge < ApplicationRecord
  CHARGE_TYPES = %w[fixed rate].freeze
  CARRIERS = %w[UPS DHL].freeze

  validates :code, presence: true, uniqueness: true, length: { maximum: 50 }
  validates :name, presence: true, length: { maximum: 100 }
  validates :charge_type, presence: true, inclusion: { in: CHARGE_TYPES }
  validates :amount, presence: true, numericality: { greater_than_or_equal_to: 0 }
  validates :carrier, inclusion: { in: CARRIERS }, allow_nil: true
  validates :effective_from, presence: true
  # The column is varchar(10); without this a longer list fails in the database.
  validates :zone, length: { maximum: 10 }

  validate :effective_date_consistency
  # Only on change, so an old row with an unusable zone can still be deactivated.
  validate :zone_names_a_zone, if: :will_save_change_to_zone?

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
  # zone. An entry written as a full label matches that label alone, because zone
  # numbers differ by carrier (Z2 is Japan for DHL, Japan and Vietnam for UPS).
  def matches_zone?(zone)
    return true if self.zone.blank?

    label = zone.to_s.strip.upcase
    zone_entries.any? { |entry| entry == label || entry == zone_key(label) }
  end

  private

  def zone_entries
    zone.to_s.split(",").map { |entry| entry.strip.upcase }.reject { |entry| zone_key(entry).empty? }
  end

  def zone_key(zone)
    zone.split("/").first.to_s
  end

  def zone_names_a_zone
    errors.add(:zone, "must name at least one zone or be empty") if zone.present? && zone_entries.empty?
  end

  def effective_date_consistency
    return unless effective_from && effective_to
    errors.add(:effective_to, "must be after effective_from") if effective_to < effective_from
  end
end
