require "rails_helper"

# Which Seoul pickup zone a partner's pickup address falls in. Pickup is priced
# by district group (the same table as the calculator's pickup selector). When
# the address names no district we cannot place it, so the cheapest zone is
# used rather than guessing a dearer one.
RSpec.describe SeoulPickupZone do
  def cost_for(*texts) = described_class.resolve(*texts)[:cost]

  it "reads a Korean district" do
    expect(cost_for("서울특별시 마포구 월드컵북로 396")).to eq(30_000)
    expect(cost_for("서울 강남구 테헤란로 152")).to eq(45_000)
    expect(cost_for("서울시 중구 세종대로 110")).to eq(40_000)
    expect(cost_for("서울 노원구 동일로")).to eq(55_000)
  end

  it "reads a district written without spaces" do
    expect(cost_for("서울특별시영등포구여의대로24")).to eq(35_000)
  end

  it "reads an English district with -gu, a space or nothing before gu" do
    expect(cost_for("396 World Cup buk-ro, Mapo-gu, Seoul")).to eq(30_000)
    expect(cost_for("Teheran-ro, Gangnam gu")).to eq(45_000)
    expect(cost_for("Songpagu, Seoul")).to eq(45_000)
    expect(cost_for("110 Sejong-daero, Jung-gu")).to eq(40_000)
  end

  it "does not mistake Jungnang-gu for Jung-gu" do
    expect(cost_for("Jungnang-gu, Seoul")).to eq(55_000)
    expect(cost_for("서울 중랑구")).to eq(55_000)
  end

  it "does not read a road named after a district as that district" do
    # Gangnam-daero runs through Seocho-gu; only the "-gu" names the district.
    expect(cost_for("Gangnam-daero 465, Seocho-gu")).to eq(45_000)
    expect(cost_for("강남대로 465, 서초구")).to eq(45_000)
    expect(cost_for("Mapo-daero 1, Jongno-gu")).to eq(40_000)
  end

  it "looks across every field it is given" do
    expect(cost_for("Seoul", nil, "Gwanak-gu office, back gate")).to eq(35_000)
  end

  it "falls back to the cheapest zone when no district can be read" do
    result = described_class.resolve("Seoul", "", nil)
    expect(result[:cost]).to eq(30_000)
    expect(result[:matched]).to be(false)
  end

  it "reports the matched district" do
    expect(described_class.resolve("Mapo-gu")).to include(matched: true, district: "Mapo")
  end
end
