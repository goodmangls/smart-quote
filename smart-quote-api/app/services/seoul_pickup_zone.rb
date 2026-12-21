# frozen_string_literal: true

# Picks the Seoul pickup zone for a pickup address, so a partner quote is
# charged the fee for where the goods actually are.
#
# A district is recognised only with its "gu" — "마포구", "Mapo-gu", "Mapo gu",
# "Mapogu" — because Seoul road names reuse district names ("강남대로" and
# "Gangnam-daero" run through Seocho-gu). If several districts appear, the
# cheapest of their zones wins. If none can be read, the cheapest zone is used:
# we cannot place the address, and guessing a dearer zone would overcharge.
class SeoulPickupZone
  Match = Struct.new(:zone, :district, keyword_init: true)

  def self.resolve(*texts)
    new(texts).resolve
  end

  def initialize(texts)
    @text = texts.compact.map(&:to_s).join(" ")
  end

  def resolve
    match = matches.min_by { |m| m.zone[:cost] }
    zone = match&.zone || cheapest_zone
    { cost: zone[:cost], matched: !match.nil?, district: match&.district }
  end

  private

  def matches
    Constants::SeoulPickup::ZONES.flat_map do |zone|
      zone[:districts].zip(zone[:districts_en]).filter_map do |ko, en|
        Match.new(zone: zone, district: en) if korean?(ko) || english?(en)
      end
    end
  end

  # "중구" is listed with its 구; the others are listed without it.
  def korean?(name)
    @text.include?(name.end_with?("구") ? name : "#{name}구")
  end

  # "Jung-gu" is listed with its -gu; the others are listed without it. The
  # leading \b keeps "Jung" from matching inside "Jungnang".
  def english?(name)
    base = name.delete_suffix("-gu")
    @text.match?(/\b#{Regexp.escape(base)}[\s-]?gu\b/i)
  end

  def cheapest_zone
    Constants::SeoulPickup::ZONES.min_by { |zone| zone[:cost] }
  end
end
