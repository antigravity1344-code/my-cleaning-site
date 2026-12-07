import React, { useId, useState } from 'react';
import { 
  ShieldCheck, 
  Sparkles, 
  Clock, 
  Star, 
  ArrowLeft, 
  MapPin, 
  Layers
} from 'lucide-react';
import { SERVICES_LIST, CITIES_DATA } from '../data/mockData';
import { ServiceType, CleanerGender } from '../types';
import { DemoInlineNotice, ProvisionalPriceNote } from './DemoNotice';
import { DEMO_COPY, DEMO_MODE, VERIFIED_TRUST_CLAIMS_AVAILABLE } from '../config/capabilities';
import { ChoiceCard } from './ChoiceCard';
import { scrollToSection } from '../utils/scrollToSection';

interface HeroProps {
  onStartBookingWithParams: (params: {
    serviceId: ServiceType;
    cleanerGender: CleanerGender;
    hours: number;
    cityName: string;
  }) => void;
  onOpenAiConsultant: () => void;
}

export const Hero: React.FC<HeroProps> = ({
  onStartBookingWithParams,
  onOpenAiConsultant
}) => {
  const [selectedService, setSelectedService] = useState<ServiceType>('home-standard');
  const [selectedGender, setSelectedGender] = useState<CleanerGender>('female');
  const [selectedHours, setSelectedHours] = useState<number>(4);
  const [selectedCity, setSelectedCity] = useState<string>('تهران');
  // پیشوند یکتا برای id برچسب‌ها و name گروه گزینه‌ها.
  const fieldId = useId();

  const currentServiceObj = SERVICES_LIST.find(s => s.id === selectedService) || SERVICES_LIST[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onStartBookingWithParams({
      serviceId: selectedService,
      cleanerGender: selectedGender,
      hours: selectedHours,
      cityName: selectedCity
    });
  };

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-emerald-900/5 via-teal-900/5 to-slate-50 pt-6 pb-10 sm:pt-8 sm:pb-16 lg:pt-14 lg:pb-14">
      {/* Decorative background blurs */}
      <div className="absolute top-0 right-1/4 -z-10 w-96 h-96 bg-emerald-300/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 left-10 -z-10 w-80 h-80 bg-teal-300/20 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-7 sm:gap-9 lg:grid-cols-12 lg:items-start lg:gap-12">
          
          {/* Left Column: Value Proposition & Highlights */}
          <div className="min-w-0 space-y-4 text-center sm:space-y-6 lg:col-span-7 lg:flex lg:flex-col lg:self-stretch lg:justify-between lg:gap-4 lg:space-y-0 lg:text-start">
            
            {/* Trust Pill */}
            <div className="inline-flex max-w-full items-center justify-center gap-2 bg-emerald-100/80 border border-emerald-200 px-3.5 py-1.5 rounded-full text-emerald-900 text-xs sm:text-sm font-bold shadow-xs lg:mx-auto lg:flex lg:w-fit lg:px-4 lg:py-2 lg:text-[1.35rem]">
              <Sparkles className="size-4 shrink-0 text-emerald-600 animate-spin" />
              <span className="lg:-translate-y-[2px]">{DEMO_MODE ? 'نسخه آزمایشی سامانه خدمات نظافت منزل و محل کار' : 'سامانه خدمات نظافت منزل و محل کار'}</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-[clamp(1.25rem,5.6vw,1.75rem)] text-balance font-black leading-[1.4] text-slate-900 sm:text-3xl lg:text-center lg:text-5xl lg:leading-tight">
              <span className="block">آشنایی با خدمات نظافت</span>
              <span className="block text-emerald-700">
                از{' '}
                <a
                  href="#services"
                  aria-label="همین‌جا، مشاهدهٔ خدمات"
                  className="rounded-sm underline decoration-2 underline-offset-4 hover:text-emerald-900 focus-visible:outline-2 focus-visible:outline-offset-4"
                  onClick={(event) => {
                    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                    event.preventDefault();
                    scrollToSection("services");
                  }}
                >
                  همین‌جا
                </a>
                {' '}درخواست بدهید
              </span>
            </h1>

            {/* Sub-headline */}
            <p className="mx-auto max-w-2xl text-pretty text-sm leading-relaxed text-slate-600 sm:text-base lg:mx-0 lg:text-xl">
              {DEMO_MODE
                ? 'این نسخه برای نمایش جریان رزرو ساخته شده است؛ هیچ درخواست واقعی ثبت نمی‌شود، متخصصی اعزام نمی‌شود و مبلغی دریافت نمی‌گردد. قیمت‌های نمایش‌داده‌شده پیشنهادی و آزمایشی هستند.'
                : 'قیمت را سرور پاکشو حساب می‌کند. پس از ثبت، هماهنگی تلفنی است و تخصیص متخصص از پنل پاکشو انجام می‌شود.'}
            </p>

            <DemoInlineNotice text={DEMO_COPY.banner} />

            {/* Reassurance Grid */}
            <div className="grid grid-cols-1 gap-2 pt-2 text-start min-[400px]:grid-cols-2 sm:grid-cols-3 sm:gap-3">
              <div className="flex items-center gap-2.5 p-3 lg:py-4 rounded-xl bg-white border border-slate-200/80 shadow-xs">
                <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div className="text-xs">
                  {VERIFIED_TRUST_CLAIMS_AVAILABLE ? <p className="font-bold text-slate-800">احراز هویت کامل</p> : <p className="font-bold text-slate-800">{DEMO_MODE ? 'فهرست متخصصین نمونه' : 'تخصیص از پنل پاکشو'}</p>}
                  {VERIFIED_TRUST_CLAIMS_AVAILABLE ? <p className="text-slate-500 text-[11px]">گواهی عدم سوءپیشینه</p> : <p className="text-slate-500 text-[11px]">مستندات در دست بررسی</p>}
                </div>
              </div>

              <div className="flex items-center gap-2.5 p-3 lg:py-4 rounded-xl bg-white border border-slate-200/80 shadow-xs">
                <div className="w-9 h-9 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center shrink-0">
                  <Star className="w-5 h-5 text-amber-500 fill-amber-400" />
                </div>
                <div className="text-xs">
                  {VERIFIED_TRUST_CLAIMS_AVAILABLE ? <p className="font-bold text-slate-800">گارانتی ۱۰۰٪ رضایت</p> : <p className="font-bold text-slate-800">گارانتی فعال نیست</p>}
                  {VERIFIED_TRUST_CLAIMS_AVAILABLE ? <p className="text-slate-500 text-[11px]">تجدید رایگان نظافت</p> : <p className="text-slate-500 text-[11px]">نیازمند تأیید رسمی</p>}
                </div>
              </div>

              <div className="flex items-center gap-2.5 p-3 lg:py-4 rounded-xl bg-white border border-slate-200/80 shadow-xs min-[400px]:col-span-2 sm:col-span-1">
                <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <Clock className="w-5 h-5" />
                </div>
                <div className="text-xs">
                  {VERIFIED_TRUST_CLAIMS_AVAILABLE ? <p className="font-bold text-slate-800">اعزام فوری و به‌موقع</p> : <p className="font-bold text-slate-800">{DEMO_MODE ? 'بدون اعزام در نسخه آزمایشی' : 'تخصیص از پنل پاکشو'}</p>}
                  {VERIFIED_TRUST_CLAIMS_AVAILABLE ? <p className="text-slate-500 text-[11px]">در کمتر از ۲ ساعت</p> : <p className="text-slate-500 text-[11px]">{DEMO_MODE ? 'سرویس اعزام متصل نیست' : 'هماهنگی نهایی تلفنی است'}</p>}
                </div>
              </div>
            </div>

            {/* Smart Consultant Banner */}
            <div className="flex flex-col items-center justify-between gap-3 p-4 sm:flex-row sm:text-start lg:p-5 rounded-2xl bg-gradient-to-r from-teal-800 to-slate-900 text-white shadow-md">
              <div className="space-y-1">
                <p className="flex items-center justify-center gap-2 text-sm font-bold sm:justify-start sm:text-base">
                  <Sparkles className="size-4 shrink-0 text-amber-300" />
                  نمی‌دانید به چند ساعت نظافت نیاز دارید؟
                </p>
                <p className="text-xs text-white/70">
                  مشاور هوشمند پاک‌شو بر اساس متراژ و نوع منزل شما، زمان و تعداد نیرو را تخمین می‌زند.
                </p>
              </div>
              <button
                onClick={onOpenAiConsultant}
                className="shrink-0 px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs transition-all shadow-xs cursor-pointer active:scale-95"
              >
                مشاوره هوشمند
              </button>
            </div>

            {/* Unverified customer/provider/rating figures intentionally omitted. */}

          </div>

          {/* Right Column: Interactive Quick Booking Widget */}
          <div className="min-w-0 lg:col-span-5">
            <div className="bg-white rounded-3xl p-4 sm:p-8 lg:p-6 shadow-xl border border-slate-200/80 relative">
              
              {/* Card Header */}
              <div className="flex items-center justify-between gap-3 pb-5 lg:pb-3 border-b border-slate-100">
                <div>
                  <h3 className="text-xl font-black text-slate-900">
                    استعلام قیمت و رزرو فوری
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    تخمین دقیق هزینه بدون نیاز به ثبت‌نام اولیه
                  </p>
                </div>
                <div className="w-10 h-10 shrink-0 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                  <Layers className="w-5 h-5" />
                </div>
              </div>

              {/* Booking Form */}
              <form onSubmit={handleSubmit} className="mt-5 space-y-4 lg:mt-3 lg:space-y-3">
                
                <div className="space-y-4 lg:grid lg:grid-cols-[minmax(6.5rem,0.75fr)_minmax(0,1.25fr)] lg:gap-3 lg:space-y-0">
                  {/* City selection */}
                  <div className="min-w-0">
                    <label htmlFor={`${fieldId}-city`} className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1">
                      <MapPin aria-hidden="true" className="w-3.5 h-3.5 text-emerald-600" />
                      انتخاب شهر
                    </label>
                    <select
                      id={`${fieldId}-city`}
                      value={selectedCity}
                      onChange={(e) => setSelectedCity(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3 text-sm font-medium text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
                    >
                      {CITIES_DATA.map(c => (
                        <option key={c.name} value={c.name}>{c.name}</option>
                      ))}
                    </select>
                  </div>

                  {/* Service Selection */}
                  <div className="min-w-0">
                    <label htmlFor={`${fieldId}-service`} className="block text-xs font-bold text-slate-700 mb-1.5">
                      نوع خدمت نظافت
                    </label>
                    <select
                      id={`${fieldId}-service`}
                      value={selectedService}
                      onChange={(e) => {
                        const newService = e.target.value as ServiceType;
                        setSelectedService(newService);
                        const s = SERVICES_LIST.find(x => x.id === newService);
                        if (s && selectedHours < s.minHours) {
                          setSelectedHours(s.minHours);
                        }
                      }}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3 text-sm font-medium text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
                    >
                      {SERVICES_LIST.map(s => (
                        <option key={s.id} value={s.id}>
                          {s.title}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Cleaner Gender */}
                <div>
                  <span id={`${fieldId}-gender`} className="block text-xs font-bold text-slate-700 mb-1.5">
                    جنسیت نیروی خدماتی
                  </span>
                  <div role="radiogroup" aria-labelledby={`${fieldId}-gender`} className="grid grid-cols-3 gap-2">
                    {([
                      { id: 'female', label: 'نظافتچی خانم' },
                      { id: 'male', label: 'نظافتچی آقا' },
                      { id: 'no-pref', label: 'فرقی ندارد' },
                    ] as const).map((g) => (
                      <ChoiceCard
                        key={g.id}
                        type="radio"
                        name={`${fieldId}-gender`}
                        checked={selectedGender === g.id}
                        onChange={() => setSelectedGender(g.id)}
                        className={`flex items-center justify-center text-center py-2 px-2 text-xs font-bold rounded-xl border transition-all ${
                          selectedGender === g.id
                            ? 'bg-emerald-50 border-emerald-600 text-emerald-800 shadow-xs'
                            : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        {g.label}
                      </ChoiceCard>
                    ))}
                  </div>
                </div>

                {/* Hours Slider / Selector */}
                {currentServiceObj.id === 'building-staircase' ? <p className="text-xs text-slate-600">قیمت راه‌پله با مشخصات ساختمان در فرم رزرو محاسبه می‌شود.</p> : <div>
                  <div className="flex items-center justify-between text-xs font-bold text-slate-700 mb-1.5">
                    <span id={`${fieldId}-hours`}>مدت زمان مورد نیاز:</span>
                    <span aria-hidden="true" className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md font-mono text-sm">
                      {selectedHours} ساعت
                    </span>
                  </div>
                  <input
                    type="range"
                    min={currentServiceObj.minHours}
                    max={12}
                    step={1}
                    value={selectedHours}
                    onChange={(e) => setSelectedHours(Number(e.target.value))}
                    aria-labelledby={`${fieldId}-hours`}
                    aria-valuetext={`${selectedHours} ساعت`}
                    className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
                  />
                  <div aria-hidden="true" className="flex justify-between text-[10px] text-slate-500 mt-1">
                    <span>حداقل {currentServiceObj.minHours} ساعت</span>
                    <span>۸ ساعت (یک روز کاری کامل)</span>
                    <span>۱۲ ساعت</span>
                  </div>
                </div>}

                {/* Price Display Box */}
                <div className="p-4 lg:p-3 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 text-white flex items-center justify-between shadow-inner">
                  <div>
                    <span className="text-sm font-bold">مشاهده قیمت</span>
                    <span className="text-xs text-white/65 block">قیمت پس از انتخاب جزئیات نمایش داده می‌شود</span>
                  </div>
                  <div className="text-left text-[11px] text-white/80 bg-white/10 px-2.5 py-1.5 rounded-lg">
                    {VERIFIED_TRUST_CLAIMS_AVAILABLE ? <span>شامل بیمه و گارانتی</span> : <span>{DEMO_MODE ? 'برآورد آزمایشی' : 'مبلغ از سرور پاکشو'}</span>}
                  </div>
                </div>

                <ProvisionalPriceNote textClassName="text-white/65" className="text-center" />

                {/* Submit Button */}
                <button
                  type="submit"
                  className="w-full flex items-center justify-center gap-2 py-3.5 px-4 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold rounded-2xl shadow-lg shadow-emerald-600/30 hover:shadow-emerald-600/40 transition-all cursor-pointer text-sm sm:text-base active:scale-98"
                >
                  <span>ادامه و انتخاب تاریخ و آدرس</span>
                  <ArrowLeft className="w-5 h-5" />
                </button>

                <p className="text-center text-[11px] text-slate-500">
                  {DEMO_MODE ? 'نسخه آزمایشی — هیچ پرداخت یا اعزام واقعی انجام نمی‌شود' : 'پرداخت در محل پس از انجام کار'}
                </p>

              </form>

            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
