# frozen_string_literal: true

# Golden output of QuoteCalculator, for refactors that must not change a price.
#
#   RAILS_ENV=test bin/rails runner script/calculator_golden.rb /tmp/before.json
#   ... refactor ...
#   RAILS_ENV=test bin/rails runner script/calculator_golden.rb /tmp/after.json
#   cmp /tmp/before.json /tmp/after.json
#
# Inputs: UPS/DHL/FEDEX x NON_DOCUMENT/DOCUMENT x every country in the UPS,
# FedEx and DHL zone maps (plus "ZZ") x WEIGHTS x packing NONE/WOODEN_BOX/VACUUM
# (DOCUMENT only unpacked, up to 5 kg, in a flat envelope so the document-only
# rate rows are reached), then every parity fixture with its
# surcharge rows. Errors are recorded by class, so a lookup that starts raising
# shows up in the diff. Everything runs in a rolled-back transaction.
require "json"

WEIGHTS = [ 0.3, 0.5, 1, 1.7, 2.5, 5, 9.9, 10.2, 20, 20.5, 30.1, 44, 70.4, 99.5, 100.2, 150, 299.9, 301, 520 ].freeze
FIXTURES = Rails.root.join("..", "shared", "test-fixtures", "calculation-parity.json")

out_path = ARGV[0] or abort "usage: bin/rails runner script/calculator_golden.rb OUT.json"
# Surcharge.delete_all below locks every surcharge row until the rollback.
# DATABASE_URL can point a test run at another database, so check both.
abort "run with RAILS_ENV=test (current: #{Rails.env})" unless Rails.env.test?
db_name = ActiveRecord::Base.connection.current_database
abort "refusing to run against #{db_name}: not a *_test database" unless db_name.end_with?("_test")
countries = (Calculators::UpsZone::ZONE_MAP.keys + Calculators::FedexZone::ZONE_MAP.keys +
             Calculators::DhlZone::ZONE_MAP.keys).uniq.sort + [ "ZZ" ]
out = {}

run = lambda do |key, input|
  out[key] = begin
    QuoteCalculator.call(input).as_json
  rescue StandardError => e
    { "error" => e.class.name, "msg" => e.message }
  end
end

ActiveRecord::Base.transaction do
  Surcharge.delete_all
  SurchargeResolver.invalidate_cache!

  %w[UPS DHL FEDEX].product(%w[NON_DOCUMENT DOCUMENT], countries, WEIGHTS, %w[NONE WOODEN_BOX VACUUM])
                   .each do |carrier, type, country, weight, packing|
    next if type == "DOCUMENT" && (packing != "NONE" || weight > 5)

    dims = if type == "DOCUMENT" then [ 32, 24, 1 ]
    elsif weight > 60 then [ 130, 90, 80 ]
    else [ 40, 30, 20 ]
    end
    run.call("#{carrier}|#{type}|#{country}|#{weight}|#{packing}", {
      originCountry: "KR", destinationCountry: country, incoterm: weight > 50 ? "DDP" : "DAP",
      packingType: packing, shippingItemType: type, overseasCarrier: carrier,
      marginPercent: 17, exchangeRate: 1400, fscPercent: 30, dutyTaxEstimate: 0,
      items: [ { id: "1", length: dims[0], width: dims[1], height: dims[2], weight: weight,
                 quantity: weight > 100 ? 2 : 1 } ]
    }.deep_stringify_keys)
  end

  JSON.parse(File.read(FIXTURES))["fixtures"].each do |f|
    Surcharge.delete_all
    (f["surchargeRules"] || []).each do |r|
      Surcharge.create!(code: r["code"], name: r["name"], name_ko: r["nameKo"], carrier: r["carrier"],
                        country_codes: r["countryCodes"], charge_type: r["chargeType"], amount: r["amount"],
                        effective_from: Date.current)
    end
    SurchargeResolver.invalidate_cache!
    run.call("fixture|#{f['name']}", f["input"])
  end

  raise ActiveRecord::Rollback
end

File.write(out_path, JSON.pretty_generate(out))
puts "cases=#{out.size} errors=#{out.values.filter_map { |v| v['error'] }.tally}"
