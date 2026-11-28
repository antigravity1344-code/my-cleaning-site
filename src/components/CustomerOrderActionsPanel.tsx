import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  getCustomerOrderActions, PakshoApiError, respondToCustomerCompletion,
  requestCustomerExtension, respondToCustomerStart,
  sendOtp, verifyOtp, type CustomerOrderActions, type OrderAnswer,
} from '../services/pakshoApi';
import { toLatinDigits } from '../services/pii';

const button = 'rounded-lg border border-emerald-700 px-3 py-2 text-sm font-bold text-emerald-800 disabled:opacity-60';
const primaryButton = button + ' bg-emerald-700 text-white';
const field = 'w-full rounded-lg border border-slate-300 px-3 py-2';
const completionLabels = {
  pending: 'پایان کار در انتظار تأیید است.',
  disputed: 'اختلاف برای بررسی مدیر ثبت شده است.',
  completed: 'پایان کار تأیید شده است.',
  rejected: 'درخواست قبلی پایان کار رد شده است.',
};

const activeStatuses = new Set(['PENDING', 'ACCEPTED', 'CONFIRMED', 'ASSIGNED', 'IN_PROGRESS', 'CANCEL_REQUESTED']);

export function CustomerOrderActionsPanel({ code, onStatus }: { code: string; onStatus: (code: string, status: string) => void }) {
  const [step, setStep] = useState<'closed' | 'phone' | 'code'>('closed');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [token, setToken] = useState('');
  const [details, setDetails] = useState<CustomerOrderActions | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const resetLogin = useCallback(() => {
    setToken('');
    setDetails(null);
    setOtp('');
    setStep('phone');
  }, []);

  const applyDetails = useCallback((updated: CustomerOrderActions) => {
    setDetails(updated);
    onStatus(code, updated.status);
  }, [code, onStatus]);

  const isActive = details != null && activeStatuses.has(details.status);
  useEffect(() => {
    if (!token || !isActive || busy) return;
    let active = true;
    let controller: AbortController | null = null;
    async function check() {
      if (controller || document.visibilityState === 'hidden') return;
      controller = new AbortController();
      const timeout = window.setTimeout(() => controller?.abort(), 8000);
      try {
        const updated = await getCustomerOrderActions(token, code, controller.signal);
        if (active) applyDetails(updated);
      } catch (err) {
        if (active && err instanceof PakshoApiError && err.status === 401) {
          resetLogin();
          setError('نشست شما پایان یافته است. دوباره با پیامک وارد شوید.');
        }
      } finally {
        window.clearTimeout(timeout);
        controller = null;
      }
    }
    const timer = window.setInterval(check, 15_000);
    document.addEventListener('visibilitychange', check);
    return () => {
      active = false;
      controller?.abort();
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', check);
    };
  }, [token, isActive, busy, code, applyDetails, resetLogin]);

  async function run(action: () => Promise<void>) {
    if (busy) return;
    setBusy(true);
    setError('');
    setNotice('');
    try { await action(); }
    catch (err) {
      if (token && err instanceof PakshoApiError && err.status === 401) {
        resetLogin();
        setError('نشست شما پایان یافته است. دوباره با پیامک وارد شوید.');
      } else {
        setError(err instanceof PakshoApiError ? err.message : 'ارتباط با سرور برقرار نشد. دوباره تلاش کنید.');
      }
    } finally { setBusy(false); }
  }

  async function refresh(authToken: string) {
    applyDetails(await getCustomerOrderActions(authToken, code));
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void run(async () => {
      if (step === 'phone') {
        await sendOtp(phone);
        setStep('code');
        setNotice('کد تأیید به شمارهٔ شما ارسال شد.');
      } else {
        const verified = await verifyOtp(phone, otp);
        await refresh(verified);
        setToken(verified);
        setOtp('');
      }
    });
  }

  function respond(kind: 'start' | 'completion', answer: OrderAnswer) {
    if (!details) return;
    void run(async () => {
      if (kind === 'start' && details.start) {
        await respondToCustomerStart(token, code, details.start.eventId, answer);

      } else if (kind === 'completion' && details.completion) {
        await respondToCustomerCompletion(token, code, details.completion.requestId, answer);
      } else return;
      await refresh(token);
      setNotice('پاسخ شما ثبت شد.');
    });
  }

  const completion = details?.completion;
  const extension = details?.extension;
  const pendingExtension = extension?.pending;
  function requestExtension() {
    if (!token || !extension?.canRequest || pendingExtension) return;
    void run(async () => {
      await requestCustomerExtension(token, code, extension.version, extension.total + extension.rate);
      await refresh(token);
    });
  }
  const agreedStart = details?.agreedStartAt ? new Date(details.agreedStartAt) : null;
  const canAnswerCompletion = completion?.status === 'pending' && completion.mode === 'customer_confirmation'
    && ['ACCEPTED', 'CONFIRMED', 'ASSIGNED', 'IN_PROGRESS'].includes(details?.status ?? '')
    && details?.startStatus !== 'disputed';

  return <section className="mt-4 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-right">
    <h2 className="font-bold text-slate-900">تأیید شروع و پایان کار</h2>
    {step === 'closed' && <button type="button" className={primaryButton} onClick={() => setStep('phone')}>ورود با شمارهٔ رزرو</button>}
    {!token && step !== 'closed' && <form onSubmit={submit} className="grid gap-3">
      {step === 'phone' ? (
        <label>شماره موبایل ثبت‌شده در سفارش
          <input className={field} type="tel" dir="ltr" autoComplete="tel-national" value={phone}
            onChange={event => setPhone(toLatinDigits(event.target.value).replace(/\D/g, '').slice(0, 11))} />
        </label>
      ) : (
        <label>کد تأیید پیامکی
          <input className={field} type="text" dir="ltr" inputMode="numeric" autoComplete="one-time-code" value={otp}
            onChange={event => setOtp(toLatinDigits(event.target.value).replace(/\D/g, '').slice(0, 4))} />
        </label>
      )}
      <button type="submit" className={primaryButton} disabled={busy || (step === 'phone' ? !/^09\d{9}$/.test(phone) : !/^\d{4}$/.test(otp))}>
        {step === 'phone' ? 'ارسال کد تأیید' : 'ورود و مشاهدهٔ جزئیات'}
      </button>
      {step === 'code' && <button type="button" className={button} disabled={busy} onClick={() => {
        resetLogin(); setError(''); setNotice('');
      }}>بازگشت به شماره موبایل</button>}
    </form>}
    {details && <>
      {agreedStart && Number.isFinite(agreedStart.getTime()) && <p>زمان شروع ثبت‌شده: {agreedStart.toLocaleString('fa-IR', {
        timeZone: 'Asia/Tehran', dateStyle: 'medium', timeStyle: 'short',
      })}</p>}
      {details.startStatus === 'disputed' && <p>اختلاف دربارهٔ شروع کار در حال بررسی است.</p>}
      {details.start && <div className="grid gap-2 rounded-lg bg-slate-50 p-3">
        <p>{details.start.kind === 'confirm_report' ? 'متخصص شروع کار را اعلام کرده است. آیا کار شروع شده؟' : 'آیا کار شروع شده است؟'}</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={primaryButton} disabled={busy} onClick={() => respond('start', 'yes')}>بله، کار شروع شده</button>
          <button type="button" className={button} disabled={busy} onClick={() => respond('start', 'no')}>خیر، کار شروع نشده</button>
        </div>
      </div>}
      {extension && (extension.canRequest || pendingExtension) && <div className="grid gap-2 rounded-lg bg-slate-50 p-3">
        <p className="font-bold">یک ساعت اضافه</p>
        <p>هزینهٔ تمدید: {(pendingExtension?.amount ?? extension.rate).toLocaleString('fa-IR')} {details.currencyUnit && details.currencyUnit !== 'toman' ? details.currencyUnit : 'تومان'}</p>
        <p>جمع با تمدید: {(pendingExtension?.total ?? extension.total + extension.rate).toLocaleString('fa-IR')} {details.currencyUnit && details.currencyUnit !== 'toman' ? details.currencyUnit : 'تومان'}</p>
        {pendingExtension ? <p>در انتظار پاسخ متخصص</p> : <button type="button" className={primaryButton} disabled={busy} onClick={requestExtension}>درخواست یک ساعت اضافه</button>}
        {!pendingExtension && extension.lastStatus === "denied" && <p>متخصص تمدید قبلی را نپذیرفت.</p>}
        {!pendingExtension && extension.lastStatus === "approved" && <p>متخصص تمدید قبلی را پذیرفت.</p>}
      </div>}
      {completion && <div className="grid gap-2 rounded-lg bg-slate-50 p-3">
        <p className="font-bold">مبلغ نهایی: {completion.finalAmount.toLocaleString('fa-IR')} {details.currencyUnit && details.currencyUnit !== 'toman' ? details.currencyUnit : 'تومان'}</p>
        {completion.actualHours !== null && <p>ساعات واقعی: {completion.actualHours.toLocaleString('fa-IR')}</p>}
        <p>{completionLabels[completion.status]}</p>
        {canAnswerCompletion && <div className="flex flex-wrap gap-2">
          <button type="button" className={primaryButton} disabled={busy} onClick={() => respond('completion', 'yes')}>تأیید پایان کار و مبلغ</button>
          <button type="button" className={button} disabled={busy} onClick={() => respond('completion', 'no')}>موافق نیستم؛ درخواست بررسی</button>
        </div>}
      </div>}
      {!details.start && !completion && !extension?.canRequest && !pendingExtension && !agreedStart && details.startStatus !== 'disputed' && <p>فعلاً اقدامی برای تأیید وجود ندارد.</p>}
      <button type="button" className={button} disabled={busy} onClick={() => void run(() => refresh(token))}>به‌روزرسانی جزئیات</button>
    </>}
    {error && <p role="alert" className="text-red-800">{error}</p>}
    {notice && <p role="status" className="text-emerald-800">{notice}</p>}
  </section>;
}
