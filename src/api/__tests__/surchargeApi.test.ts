import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createSurcharge, updateSurcharge, type SurchargeRule } from '../surchargeApi';
import fixture from '../../../shared/test-fixtures/surcharge-payload.json';

vi.mock('../apiClient', () => ({
  request: vi.fn(),
}));

import { request } from '../apiClient';
const mockRequest = vi.mocked(request);

const sentBody = () => JSON.parse(mockRequest.mock.calls[0][1]!.body as string);

describe('surchargeApi write requests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // The API permits snake_case only and drops anything else without an error.
  it.each([
    ['a UPS rule', fixture],
    ['a FedEx-only rule', fixture.fedex],
  ])('sends every form field under the name the API permits (%s)', async (_name, payload) => {
    await createSurcharge(payload.form as Partial<SurchargeRule>);

    expect(mockRequest.mock.calls[0][0]).toBe('/api/v1/surcharges');
    expect(sentBody()).toEqual(payload.request);
  });

  it('keeps nulls, so an edit can clear the end date and the countries', async () => {
    await updateSurcharge(7, { effectiveTo: null, zone: null, countryCodes: [] });

    expect(mockRequest.mock.calls[0][0]).toBe('/api/v1/surcharges/7');
    expect(sentBody()).toEqual({ effective_to: null, zone: null, country_codes: '' });
  });

  it('leaves out fields that were not given', async () => {
    await updateSurcharge(7, { amount: 5000 });

    expect(sentBody()).toEqual({ amount: 5000 });
  });
});
