import { afterEach, expect, it, vi } from 'vitest';
import { expectedWebBookingStartAt } from './bookingStart';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.resetModules();
});

it('converts an exact Tehran time and handles crossing UTC midnight', () => {
  expect(expectedWebBookingStartAt('2026-12-10', '۰۸:۳۰')).toBe('2026-12-10T05:00:00.000Z');
  expect(expectedWebBookingStartAt('۲۰۲۶-۱۲-۱۰', '٠١:٠٥')).toBe('2026-12-09T21:35:00.000Z');
});

it('does not infer an exact time from a range, an invalid clock time or invalid date', () => {
  expect(expectedWebBookingStartAt('2026-12-10', '۰۹:۰۰ تا ۱۳:۰۰')).toBeUndefined();
  expect(expectedWebBookingStartAt('2026-12-10', 'صبح')).toBeUndefined();
  expect(expectedWebBookingStartAt('2026-12-10', '24:00')).toBeUndefined();
  expect(expectedWebBookingStartAt('2026-02-30', '12:30')).toBeUndefined();
});

it('sends exact start beside the existing display fields, omits it for a range', async () => {
  vi.stubEnv('VITE_PAKSHO_API_BASE', 'https://paksho.example');
  const fetcher = vi.fn(async (_url: string, _options: RequestInit) =>
    new Response(JSON.stringify({success:true,order:{id:'ORD-TEST',status:'PENDING',price:600000}}), {status:200}));
  vi.stubGlobal('fetch', fetcher);
  const {createOrder} = await import('./pakshoApi');
  const input = {
    serviceId:'home-standard', quantity:4, quoteToken:'test', confirmedTotal:600000,
    address:'نمونه', date:'2026-12-10',time:'۰۸:۳۰',customerName:'آزمایشی',customerPhone:'09120000000',clientRequestId:'test-one',
  };
  await createOrder('session', input);
  await createOrder('session', {...input,time:'صبح'});
  expect(JSON.parse(String(fetcher.mock.calls[0][1].body))).toMatchObject({
    date:'2026-12-10', time:'۰۸:۳۰', expectedStartAt:'2026-12-10T05:00:00.000Z',
  });
  expect(JSON.parse(String(fetcher.mock.calls[1][1].body))).not.toHaveProperty('expectedStartAt');
});
