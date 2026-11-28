// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { cleanup, render, screen, fireEvent, waitFor } from '@testing-library/react';
import { OrderTrackingPage, trackStatusLabel } from './OrderTrackingPage';
import * as api from '../services/pakshoApi';

vi.mock('../services/pakshoApi', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../services/pakshoApi')>();
  return { ...actual, isPakshoConfigured: vi.fn(() => true), trackOrder: vi.fn(), sendOtp: vi.fn(), verifyOtp: vi.fn(), getCustomerOrderActions: vi.fn(), respondToCustomerStart: vi.fn(), respondToCustomerCompletion: vi.fn() };
});

describe('OrderTrackingPage (نسخه متصل — فقط ORD)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });
  afterEach(() => cleanup());

  it('برچسب وضعیت‌های واقعی را فارسی نشان می‌دهد و وضعیت ناشناخته را پنهان می‌کند', () => {
    expect(trackStatusLabel('PENDING')).toBe('در انتظار متخصص');
    expect(trackStatusLabel('SOMETHING_NEW')).toBe('وضعیت جدید');
  });

  it('کد نامعتبر را بدون تماس با سرور رد می‌کند', async () => {
    render(<OrderTrackingPage pathname="/track" />);
    const input = screen.queryByLabelText('کد پیگیری');
    if (!input) return;
    fireEvent.change(input, { target: { value: 'abc' } });
    fireEvent.submit(input.closest('form')!);
    expect((await screen.findByRole('alert')).textContent).toContain('کد پیگیری معتبر نیست');
    expect(api.trackOrder).not.toHaveBeenCalled();
  });

  it('کد Crockford مستقل را بدون تماس با API رد می‌کند', async () => {
    render(<OrderTrackingPage pathname="/track" />);
    fireEvent.change(screen.getByLabelText('کد پیگیری'), { target: { value: 'abcd-efgh-jkmn-pqrs' } });
    fireEvent.submit(screen.getByLabelText('کد پیگیری').closest('form')!);
    expect((await screen.findByRole('alert')).textContent).toContain('کد پیگیری معتبر نیست');
    expect(api.trackOrder).not.toHaveBeenCalled();
  });

  it('نتیجهٔ سفارش ORD را فقط با فیلدهای عمومی نشان می‌دهد', async () => {
    vi.mocked(api.trackOrder).mockResolvedValue({
      trackingCode: 'ORD-ABC-0123abcd',
      status: 'CONFIRMED',
      serviceTitle: 'نظافت منزل',
      date: '2026-11-20',
      time: '10:00',
      area: 'تهران',
      createdAt: null,
    });
    render(<OrderTrackingPage pathname="/track" />);
    fireEvent.change(screen.getByLabelText('کد پیگیری'), { target: { value: 'ord-abc-0123abcd' } });
    fireEvent.submit(screen.getByLabelText('کد پیگیری').closest('form')!);
    await waitFor(() => expect(document.body.textContent).toContain('تأیید شده'));
    expect(document.body.textContent).toContain('نظافت منزل');
    expect(api.trackOrder).toHaveBeenCalledWith('ORD-ABC-0123abcd');
  });

  it('از مسیر /track/:code به‌صورت خودکار برای ORD جست‌وجو می‌کند', async () => {
    vi.mocked(api.trackOrder).mockResolvedValue({
      trackingCode: 'ORD-TESTEX-230e612f',
      status: 'ACCEPTED',
      serviceTitle: 'نظافت عادی منزل',
      date: 'امروز',
      time: '۰۸:۳۰ الی ۱۲:۳۰',
      area: 'تهران',
      createdAt: null,
    });
    render(<OrderTrackingPage pathname="/track/ORD-TESTEX-230e612f" />);
    await waitFor(() => expect(api.trackOrder).toHaveBeenCalledWith('ORD-TESTEX-230e612f'));
    expect((screen.getByLabelText('کد پیگیری') as HTMLInputElement).value).toBe('ORD-TESTEX-230e612f');
    await waitFor(() => expect(document.body.textContent).toContain('پذیرفته‌شده'));
  });

  it('مسیر /track با کد Crockford را بدون تماس API رد می‌کند', async () => {
    render(<OrderTrackingPage pathname="/track/ABCD-EFGH-JKMN-PQRS" />);
    expect((await screen.findByRole('alert')).textContent).toContain('کد پیگیری معتبر نیست');
    expect(api.trackOrder).not.toHaveBeenCalled();
  });

  it('برای کد نامعتبر در URL پیام مناسب می‌دهد', async () => {
    render(<OrderTrackingPage pathname="/track/not-a-code" />);
    expect((await screen.findByRole('alert')).textContent).toContain('کد پیگیری معتبر نیست');
    expect(api.trackOrder).not.toHaveBeenCalled();
  });

  it('برای سفارش پیدا نشده پیام مناسب می‌دهد', async () => {
    vi.mocked(api.trackOrder).mockResolvedValue(null);
    render(<OrderTrackingPage pathname="/track/ORD-MISSING-00000000" />);
    expect((await screen.findByRole('alert')).textContent).toContain('سفارشی با این کد پیدا نشد');
  });
});

it('lets the verified web customer confirm start and completion for the same order', async () => {
  const code = 'ORD-TESTEX-230e612f';
  vi.mocked(api.trackOrder).mockResolvedValue({
    trackingCode: code, status: 'ACCEPTED', serviceTitle: 'راه‌پله و مشاعات', date: null, time: null, area: null, createdAt: null,
  });
  vi.mocked(api.sendOtp).mockResolvedValue(undefined);
  vi.mocked(api.verifyOtp).mockResolvedValue('customer-session');
  vi.mocked(api.respondToCustomerStart).mockResolvedValue(undefined);
  vi.mocked(api.respondToCustomerCompletion).mockResolvedValue(undefined);
  const start = { status: 'ACCEPTED', startStatus: 'worker_reported', agreedStartAt: null, start: { kind: 'confirm_report' as const, eventId: 'start-1' }, completion: null, currencyUnit: 'تومان' };
  const confirmed = { ...start, startStatus: 'customer_confirmed', agreedStartAt: '2026-11-26T16:13:17.849Z', start: null };
  const final = { ...confirmed, completion: {
    requestId: 'end-1', status: 'pending' as const, mode: 'customer_confirmation' as const, actualHours: null, finalAmount: 1177000,
  } };
  vi.mocked(api.getCustomerOrderActions).mockResolvedValueOnce(start).mockResolvedValueOnce(confirmed).mockResolvedValueOnce(final).mockResolvedValueOnce({
    ...final, status: 'COMPLETED', completion: { ...final.completion, status: 'completed' },
  });
  const { unmount } = render(<OrderTrackingPage pathname={'/track/' + code} />);
  try {
    const login = await screen.findByRole('button', { name: 'ورود با شمارهٔ رزرو' });
    expect(api.getCustomerOrderActions).not.toHaveBeenCalled();
    expect(screen.queryByText(/مبلغ نهایی/)).toBeNull();
    fireEvent.click(login);
    fireEvent.change(screen.getByLabelText('شماره موبایل ثبت‌شده در سفارش'), { target: { value: '۰۹۱۲۳۴۵۶۷۸۹' } });
    fireEvent.click(screen.getByRole('button', { name: 'ارسال کد تأیید' }));
    const otp = await screen.findByLabelText('کد تأیید پیامکی');
    fireEvent.change(otp, { target: { value: '۱۲۳۴' } });
    fireEvent.click(screen.getByRole('button', { name: 'ورود و مشاهدهٔ جزئیات' }));
    fireEvent.click(await screen.findByRole('button', { name: 'بله، کار شروع شده' }));
    expect(api.getCustomerOrderActions).toHaveBeenCalledWith('customer-session', code);
    expect(api.respondToCustomerStart).toHaveBeenCalledWith('customer-session', code, 'start-1', 'yes');
    await screen.findByText(/زمان شروع ثبت‌شده/);
    expect(screen.queryByRole('button', { name: 'تأیید پایان کار و مبلغ' })).toBeNull();
    fireEvent(document, new Event('visibilitychange'));
    expect(await screen.findByText('مبلغ نهایی: ۱٬۱۷۷٬۰۰۰ تومان')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'تأیید پایان کار و مبلغ' }));
    expect(await screen.findByText('انجام شده')).toBeTruthy();
    expect(api.respondToCustomerCompletion).toHaveBeenCalledWith('customer-session', code, 'end-1', 'yes');
  } finally { unmount(); }
});
