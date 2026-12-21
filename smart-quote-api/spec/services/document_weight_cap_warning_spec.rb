require "rails_helper"

# The warning shown when a Document shipment is heavier than the carrier's
# Document table. The comparison always read the *_DOC_MAX_KG constants, but
# the message used to hardcode "2.0kg" / "2.5kg" / "5.0kg": moving a cap would
# have rated correctly and still told the user the old cap. The frontend
# interpolates the cap (calculationService.ts), so both sides now print the
# same text — "2kg", not "2.0kg".
RSpec.describe QuoteCalculator, "document weight cap warning" do
  def warnings_for(carrier, weight, country: "US")
    QuoteCalculator.call(
      originCountry: "KR",
      destinationCountry: country,
      destinationZip: "10001",
      incoterm: "DAP",
      packingType: "NONE",
      shippingItemType: "DOCUMENT",
      items: [ { id: "1", length: 10, width: 10, height: 10, weight: weight, quantity: 1 } ],
      marginPercent: 0,
      dutyTaxEstimate: 0,
      exchangeRate: 1400,
      fscPercent: 0,
      overseasCarrier: carrier
    )[:warnings]
  end

  it "prints each carrier's cap exactly as the frontend does" do
    expect(warnings_for("DHL", 3)).to include(
      "Document rates apply up to 2kg on DHL; Parcel tariff used for this weight."
    )
    expect(warnings_for("FEDEX", 3)).to include(
      "Document rates apply up to 2.5kg on FedEx (Envelope/Pak); IP Parcel tariff used for this weight."
    )
    expect(warnings_for("UPS", 6)).to include(
      "Document rates apply up to 5kg on UPS; Parcel tariff used for this weight."
    )
  end

  it "follows the constant when a cap changes" do
    stub_const("Constants::UpsTariff::UPS_DOC_MAX_KG", 4)

    expect(warnings_for("UPS", 4.5)).to include(
      "Document rates apply up to 4kg on UPS; Parcel tariff used for this weight."
    )
  end

  it "does not warn at or under the cap" do
    expect(warnings_for("UPS", 5).grep(/Document rates apply/)).to be_empty
  end
end
