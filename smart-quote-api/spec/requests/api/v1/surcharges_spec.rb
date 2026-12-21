# frozen_string_literal: true

require "rails_helper"

RSpec.describe "Api::V1::Surcharges", type: :request do
  let(:admin) { create(:user, :admin) }
  let(:user) { create(:user) }
  let(:admin_headers) { auth_headers(jwt_token_for(admin)) }
  let(:user_headers) { auth_headers(jwt_token_for(user)) }
  let(:json) { JSON.parse(response.body) }

  let(:valid_params) do
    {
      code: "TEST_SGF",
      name: "Test Surge Fee",
      carrier: "UPS",
      charge_type: "fixed",
      amount: 4722,
      effective_from: Date.current.iso8601
    }
  end

  describe "authorization" do
    it "returns 401 without authentication" do
      get "/api/v1/surcharges"
      expect(response).to have_http_status(:unauthorized)
    end

    it "hides admin CRUD from members" do
      get "/api/v1/surcharges", headers: user_headers
      expect(response).to have_http_status(:forbidden)

      post "/api/v1/surcharges", params: valid_params, headers: user_headers, as: :json
      expect(response).to have_http_status(:forbidden)
    end

    it "takes the zone from the carrier and country when none is given" do
      Surcharge.create!(valid_params.merge(code: "IN_ZONE", zone: "Z8"))
      Surcharge.create!(valid_params.merge(code: "OTHER_ZONE", zone: "Z5"))
      SurchargeResolver.invalidate_cache!

      get "/api/v1/surcharges/resolve", params: { carrier: "UPS", country: "AE" }, headers: user_headers
      expect(json["surcharges"].map { |s| s["code"] }).to eq([ "IN_ZONE" ])
    end

    it "keeps a rule stored as a zone label to the carrier that uses it" do
      Surcharge.new(valid_params.merge(code: "DHL_LABEL", carrier: nil, zone: "Z2/Japan")).save!(validate: false)
      SurchargeResolver.invalidate_cache!

      codes = %w[DHL UPS].index_with do |carrier|
        SurchargeResolver.resolve(carrier: carrier, country: "JP").map { |s| s[:code] }
      end
      expect(codes).to eq("DHL" => [ "DHL_LABEL" ], "UPS" => [])
    end

    it "finds an old carrier label rule by an explicit rate key" do
      Surcharge.new(valid_params.merge(code: "DHL_ASIA", carrier: "DHL", zone: "Z1/Asia")).save!(validate: false)
      SurchargeResolver.invalidate_cache!

      get "/api/v1/surcharges/resolve", params: { carrier: "DHL", country: "CN", zone: "Z1" }, headers: user_headers
      expect(json["surcharges"].map { |s| s["code"] }).to eq([ "DHL_ASIA" ])
    end

    it "applies no zoned surcharge to a country outside the carrier's zone table" do
      Surcharge.create!(valid_params.merge(code: "IN_ZONE", zone: "Z8"))
      SurchargeResolver.invalidate_cache!

      get "/api/v1/surcharges/resolve", params: { carrier: "UPS", country: "ZZ" }, headers: user_headers
      expect(response).to have_http_status(:ok)
      expect(json["surcharges"]).to eq([])
    end

    it "allows members to resolve" do
      get "/api/v1/surcharges/resolve", params: { carrier: "UPS", country: "IL" }, headers: user_headers
      expect(response).to have_http_status(:ok)
      expect(json).to have_key("surcharges")
    end
  end

  describe "POST /api/v1/surcharges" do
    it "creates a surcharge, stamps the creator, and records an audit log" do
      expect {
        post "/api/v1/surcharges", params: valid_params, headers: admin_headers, as: :json
      }.to change { AuditLog.where(action: "surcharge.created").count }.by(1)

      expect(response).to have_http_status(:created)
      expect(json["code"]).to eq("TEST_SGF")
      expect(Surcharge.find_by(code: "TEST_SGF").created_by).to eq(admin.email)
    end

    # Same file as src/api/__tests__/surchargeApi.test.ts, so the body the admin
    # form sends is the body checked here.
    it "stores every field the admin form sends" do
      payload = JSON.parse(File.read(Rails.root.join("..", "shared", "test-fixtures", "surcharge-payload.json")))

      post "/api/v1/surcharges", params: payload["request"], headers: admin_headers, as: :json

      expect(response).to have_http_status(:created)
      expect(json).to include(payload["form"])
    end

    # Before 2026-12-21 the model allowed UPS and DHL only, so a FedEx-only rule
    # was rejected and the only way to charge FedEx was "All Carriers".
    it "stores a FedEx-only rule and applies it to FedEx quotes only" do
      payload = JSON.parse(File.read(Rails.root.join("..", "shared", "test-fixtures", "surcharge-payload.json")))["fedex"]

      post "/api/v1/surcharges", params: payload["request"], headers: admin_headers, as: :json

      expect(response).to have_http_status(:created)
      expect(json).to include(payload["form"])

      codes = ->(carrier) { SurchargeResolver.resolve(carrier: carrier, country: "JP").map { |s| s[:code] } }
      expect(codes.call("FEDEX")).to include("PSS_JP_FX")
      expect(codes.call("UPS")).not_to include("PSS_JP_FX")
      expect(SurchargeResolver.resolve(carrier: "FEDEX", country: "SG").map { |s| s[:code] }).not_to include("PSS_JP_FX")
    end

    # Deactivated and deleted rows leave the admin list, so adding the code again
    # is the only way back.
    it "brings a deactivated code back with the new values" do
      old = Surcharge.create!(valid_params.merge(is_active: false, zone: "Z5", amount: 1, name_ko: "옛",
                                                  country_codes: "IL", effective_to: Date.current))

      expect {
        post "/api/v1/surcharges", params: valid_params.merge(zone: nil), headers: admin_headers, as: :json
      }.not_to change(Surcharge, :count)

      expect(response).to have_http_status(:created)
      expect(old.reload).to have_attributes(is_active: true, zone: nil, amount: 4722)
    end

    # The old row is reused for the code only: nothing left out of the request survives.
    it "starts a revived code from the defaults of a new surcharge" do
      old = Surcharge.create!(valid_params.merge(is_active: false, zone: "Z5", name_ko: "옛", country_codes: "IL",
                                                 effective_from: 1.year.ago.to_date, effective_to: 1.month.ago.to_date,
                                                 source_url: "https://old.example"))

      post "/api/v1/surcharges", params: valid_params, headers: admin_headers, as: :json

      expect(response).to have_http_status(:created)
      expect(old.reload).to have_attributes(zone: nil, name_ko: nil, country_codes: "", effective_to: nil,
                                            source_url: nil, effective_from: Date.current)
    end

    # The revived row already holds the zone and carrier, so a check that only
    # runs on change would let an old invalid rule come back unchecked.
    it "checks a revived code like a new one" do
      Surcharge.new(valid_params.merge(code: "OLD_ZONE", carrier: nil, zone: "Z2", is_active: false))
               .save!(validate: false)

      post "/api/v1/surcharges", params: valid_params.merge(code: "OLD_ZONE", carrier: nil, zone: "Z2"),
                                 headers: admin_headers, as: :json

      expect(response).to have_http_status(:unprocessable_content)
      expect(Surcharge.find_by(code: "OLD_ZONE").is_active).to be(false)
    end

    # Re-adding it switched off changes neither zone, carrier nor is_active, so the
    # check has to run because the row is revived, not because a value changed.
    it "checks a code revived as inactive like a new one" do
      Surcharge.new(valid_params.merge(code: "OLD_ZONE", carrier: nil, zone: "Z2", is_active: false))
               .save!(validate: false)

      post "/api/v1/surcharges",
           params: valid_params.merge(code: "OLD_ZONE", carrier: nil, zone: "Z2", is_active: false),
           headers: admin_headers, as: :json

      expect(response).to have_http_status(:unprocessable_content)
    end

    it "explains a rejected zone in the error message the screen shows" do
      post "/api/v1/surcharges", params: valid_params.merge(zone: "Z5,Z99"), headers: admin_headers, as: :json

      expect(response).to have_http_status(:unprocessable_content)
      expect(json["error"]["message"]).to include("Z99")
    end

    it "still rejects a code that is in use" do
      Surcharge.create!(valid_params)

      post "/api/v1/surcharges", params: valid_params, headers: admin_headers, as: :json

      expect(response).to have_http_status(:unprocessable_content)
    end

    it "returns validation errors for an incomplete payload" do
      post "/api/v1/surcharges", params: valid_params.except(:name), headers: admin_headers, as: :json

      expect(response).to have_http_status(:unprocessable_content)
      expect(json.dig("error", "code")).to eq("VALIDATION_ERROR")
    end
  end

  describe "PUT /api/v1/surcharges/:id and DELETE" do
    let!(:surcharge) do
      Surcharge.create!(valid_params.merge(created_by: admin.email))
    end

    it "updates and audits" do
      expect {
        put "/api/v1/surcharges/#{surcharge.id}", params: { amount: 5000 }, headers: admin_headers, as: :json
      }.to change { AuditLog.where(action: "surcharge.updated").count }.by(1)

      expect(response).to have_http_status(:ok)
      expect(surcharge.reload.amount).to eq(5000)
    end

    it "soft-deletes (deactivates) instead of destroying" do
      expect {
        delete "/api/v1/surcharges/#{surcharge.id}", headers: admin_headers
      }.to change { AuditLog.where(action: "surcharge.deleted").count }.by(1)

      expect(response).to have_http_status(:ok)
      expect(surcharge.reload.is_active).to be(false)
      expect(Surcharge.exists?(surcharge.id)).to be(true)
    end

    it "excludes deactivated surcharges from the index" do
      surcharge.update!(is_active: false)

      get "/api/v1/surcharges", headers: admin_headers

      expect(json["surcharges"].map { |s| s["code"] }).not_to include("TEST_SGF")
    end
  end
end
