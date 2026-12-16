require "rails_helper"

# A destination that has a zone but no rate row must be refused, as the
# calculator page already does. Before this the API answered 200 / 201 with the
# international leg priced at 0. Runs the real calculator; only the rate tables
# are emptied.
RSpec.describe "Quotes without a carrier rate", type: :request do
  let(:params) do
    {
      destinationCountry: "US",
      destinationZip: "10001",
      incoterm: "DAP",
      packingType: "NONE",
      exchangeRate: 1300.0,
      fscPercent: 27.5,
      marginPercent: 15,
      overseasCarrier: "UPS",
      items: [ { quantity: 1, weight: 5.0, length: 40, width: 30, height: 20 } ]
    }
  end

  before do
    allow(Calculators::RateTableResolver).to receive(:call).and_return(
      { exact: {}, range: [], used_document: false }
    )
    allow(Rails.logger).to receive(:error)
  end

  def expect_rate_not_found
    expect(response).to have_http_status(:unprocessable_content)
    error = JSON.parse(response.body)["error"]
    expect(error["code"]).to eq("RATE_NOT_FOUND")
    expect(error["message"]).to include("UPS")
    # An incomplete rate table is our defect, not the caller's, so it must leave a trace.
    expect(Rails.logger).to have_received(:error).with(/RateNotFoundError/)
  end

  it "refuses POST /quotes/calculate" do
    post "/api/v1/quotes/calculate", params: params, as: :json

    expect_rate_not_found
  end

  %i[member admin].each do |role|
    it "refuses POST /quotes for a #{role} and saves nothing" do
      headers = auth_headers(jwt_token_for(create(:user, *(role == :admin ? [ :admin ] : []))))

      expect { post "/api/v1/quotes", params: params, headers: headers, as: :json }
        .not_to change(Quote, :count)

      expect_rate_not_found
    end
  end

  it "refuses POST /quote_api/quotes and saves nothing" do
    identity = "spec@partner.quote-api"
    key = create(:partner_api_key, margin_identity: identity)
    create(:margin_rule, :flat, name: "Partner", match_email: identity, priority: 90, margin_percent: 24)
    payload = {
      service_type: "express_courier",
      carrier: "UPS",
      origin: { country: "KR" },
      destination: { country: "BE" },
      cargo: { packages: [ { quantity: 1, length_cm: 55, width_cm: 55, height_cm: 33, gross_weight_kg: 77 } ] },
      terms: { incoterms: "DAP" }
    }

    expect {
      post "/api/v1/quote_api/quotes", params: payload,
           headers: { "X-API-Key" => key.instance_variable_get(:@raw_key) }, as: :json
    }.not_to change(Quote, :count)

    expect_rate_not_found
  end
end
