import React, { useId, useState, useMemo } from 'react';
import { Calculator, Sparkles, ArrowLeft } from 'lucide-react';
import { SERVICES_LIST } from '../data/mockData';
import { ServiceType, CleanerGender } from '../types';
import {
  calculatePrice,
  calculateRecommendedHours,
} from '../pricing/pricingEngine';
import { DemoInlineNotice, ProvisionalPriceNote } from './DemoNotice';
import { DEMO_COPY, DEMO_MODE } from '../config/capabilities';
import { ChoiceCard } from './ChoiceCard';
import { isPakshoConfigured } from '../services/pakshoApi';
import { QUOTE_PENDING_TEXT, quoteErrorText, usePakshoQuote } from '../services/usePakshoQuote';

import { StaircaseWebForm } from './StaircaseWebForm';
import { buildingOptions, DEFAULT_RATES, calculateStaircase } from '../pricing/staircase';

interface CostCalculatorProps {
  onProceedToBooking: (calcData: {
    serviceId: ServiceType;
    hours: number;
    squareMeters: number;
    building?: Record<string, string | number | boolean>;
    roomsCount: number;
    selectedAddons: string[];
    hasDetergentPackage: boolean;
    cleanerGender: CleanerGender;
  }) => void;
}

export const CostCalculator: React.FC<CostCalculatorProps> = ({
  onProceedToBooking
}) => {
  const [serviceId, setServiceId] = useState<ServiceType>('home-standard');
  const [building, setBuilding] = useState(buildingOptions);
  const changeBuilding = (key: string, value: string | number | boolean) => setBuilding(old => ({ ...old, [key]: value }));
  const isStairs = serviceId === 'building-staircase';
  const [squareMeters, setSquareMeters] = useState<number>(95);
  const [roomsCount, setRoomsCount] = useState<number>(2);
  const [bathroomsCount, setBathroomsCount] = useState<number>(1);
  const [cleanerGender, setCleanerGender] = useState<CleanerGender>('no-pref');
  const [hasSelection, setHasSelection] = useState(false);
  // افزودنی‌ها و پکیج شوینده در حالت نمایشی نیستند (تصمیم مالک، ۱۰ نوامبر ۲۰۲۶).
  const selectedAddons: string[] = [];
  const hasDetergentPackage = false;
  // پیشوند یکتا برای id برچسب‌ها و name گروه‌های گزینه.
  const fieldId = useId();

  const currentService = SERVICES_LIST.find(s => s.id === serviceId) || SERVICES_LIST[0];

  // برآورد ساعت پیشنهادی از موتور مشترک قیمت‌گذاری (تنها منبع حقیقت)
  const recommendedHours = useMemo(
    () => calculateRecommendedHours({ serviceId, squareMeters, roomsCount, bathroomsCount }),
    [serviceId, squareMeters, roomsCount, bathroomsCount],
  );

  const pakshoMode = isPakshoConfigured();
  const serverPrice = usePakshoQuote(pakshoMode && hasSelection, serviceId, recommendedHours, false, undefined, undefined, pakshoMode && hasSelection, building);
  const stairRates = pakshoMode ? serverPrice.stairRates : DEFAULT_RATES;
  const stairPreview = isStairs && stairRates ? calculateStaircase(stairRates, building) : null;
  const calculation = useMemo(
    () => pakshoMode || isStairs ? null :
      calculatePrice({
        serviceId,
        hours: recommendedHours,
        addonIds: selectedAddons,
        hasDetergentPackage,
      }),
    [pakshoMode, isStairs, serviceId, recommendedHours, selectedAddons, hasDetergentPackage],
  );
  const total = serverPrice.quote?.total ?? stairPreview?.total ?? calculation?.total;

  const handleBook = () => {
    // فقط ورودی‌های خام منتقل می‌شوند. مبلغ در فرم رزرو با همان موتور مشترک
    // بازمحاسبه می‌شود تا قیمت نمایش‌داده‌شده و فاکتور از یک منبع واحد بیایند.
    onProceedToBooking({
      serviceId,
      hours: recommendedHours,
      ...(isStairs ? { building } : {}),
      squareMeters,
      roomsCount,
      selectedAddons,
      hasDetergentPackage,
      cleanerGender,
    });
  };return (
    <section id="calculator" className="py-16 sm:py-20 bg-white border-y border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Title */}
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-12">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
            <Calculator className="w-3.5 h-3.5 text-emerald-600" />
            <span>شفافیت کامل در قیمت‌گذاری</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
            محاسبه‌گر آنلاین و تخمین آنی هزینه
          </h2>
          <p className="text-slate-600 text-sm sm:text-base">
            مشخصات منزل یا محل کار خود را تنظیم کنید تا مدت زمان پیشنهادی و برآورد هزینه را ببینید. مبلغ نهایی توسط سرور پاک‌شو تأیید می‌شود.
          </p>
        </div>

        {/* Calculator Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Controls Config (8 cols) */}
          <div className="lg:col-span-7 paksho-calc-panel rounded-3xl p-6 sm:p-8 border space-y-6" onChange={() => setHasSelection(true)}>
            <DemoInlineNotice text={DEMO_COPY.orderFlowNotice} />
            
            {/* Service Type Selection */}
            <div>
              <span id={`${fieldId}-service`} className="block text-xs font-bold text-slate-700 mb-2">
                ۱. نوع خدمت نظافت را انتخاب کنید:
              </span>
              <div role="radiogroup" aria-labelledby={`${fieldId}-service`} className="grid grid-cols-2 sm:grid-cols-3 gap-2" onClick={() => setHasSelection(true)}>
                {SERVICES_LIST.map(s => (
                  <ChoiceCard
                    key={s.id}
                    type="radio"
                    name={`${fieldId}-service`}
                    checked={serviceId === s.id}
                    onChange={() => setServiceId(s.id)}
                    className={`flex flex-col justify-center p-3 text-right rounded-2xl border transition-all ${
                      serviceId === s.id
                        ? 'bg-white border-emerald-600 shadow-xs'
                        : 'bg-white border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <span className={`text-xs font-bold block ${serviceId === s.id ? 'text-emerald-900' : 'text-slate-800'}`}>
                      {s.title}
                    </span>
                    <span className="text-[11px] text-slate-500 font-mono mt-0.5 block">
                      مشاهده قیمت
                    </span>
                  </ChoiceCard>
                ))}
              </div>
            </div>

            {isStairs ? <StaircaseWebForm confirmedTotal={serverPrice.quote?.total} rates={stairRates} values={building} change={changeBuilding} /> : <>
            {/* Square meters Slider */}
            <div>
              <div className="flex items-center justify-between text-xs font-bold text-slate-700 mb-2">
                <span id={`${fieldId}-area`}>۲. متراژ تقریبی فضا:</span>
                <span aria-hidden="true" className="bg-emerald-700 text-white font-mono text-sm px-3 py-0.5 rounded-lg shadow-xs">
                  {squareMeters} متر مربع
                </span>
              </div>
              <input
                type="range"
                min={40}
                max={300}
                step={5}
                value={squareMeters}
                onChange={(e) => setSquareMeters(Number(e.target.value))}
                aria-labelledby={`${fieldId}-area`}
                aria-valuetext={`${squareMeters} متر مربع`}
                className="w-full h-2.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
              />
              <div aria-hidden="true" className="flex justify-between text-[11px] text-slate-500 mt-1.5">
                <span>کوچک (۴۰ تا ۷۰ متر)</span>
                <span>متوسط (۸۰ تا ۱۲۰ متر)</span>
                <span>بزرگ (۱۳۰ تا ۳۰۰+ متر)</span>
              </div>
            </div>

            {/* Rooms and Bathrooms count */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Rooms */}
              <div className="bg-white p-4 rounded-2xl border border-slate-200">
                <span id={`${fieldId}-rooms`} className="block text-xs font-bold text-slate-700 mb-2">
                  تعداد اتاق خواب‌ها:
                </span>
                <div role="radiogroup" aria-labelledby={`${fieldId}-rooms`} className="flex items-center justify-between">
                  {[1, 2, 3, 4, 5].map(num => (
                    <ChoiceCard
                      key={num}
                      type="radio"
                      name={`${fieldId}-rooms`}
                      checked={roomsCount === num}
                      onChange={() => setRoomsCount(num)}
                      className={`flex items-center justify-center w-9 h-9 rounded-xl font-bold font-mono text-sm transition-all ${
                        roomsCount === num
                          ? 'bg-emerald-700 text-white shadow-md'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {num === 5 ? '+۵' : num}
                    </ChoiceCard>
                  ))}
                </div>
              </div>

              {/* Bathrooms */}
              <div className="bg-white p-4 rounded-2xl border border-slate-200">
                <span id={`${fieldId}-baths`} className="block text-xs font-bold text-slate-700 mb-2">
                  تعداد سرویس بهداشتی / حمام:
                </span>
                <div role="radiogroup" aria-labelledby={`${fieldId}-baths`} className="flex items-center justify-between">
                  {[1, 2, 3, 4].map(num => (
                    <ChoiceCard
                      key={num}
                      type="radio"
                      name={`${fieldId}-baths`}
                      checked={bathroomsCount === num}
                      onChange={() => setBathroomsCount(num)}
                      className={`flex items-center justify-center w-9 h-9 rounded-xl font-bold font-mono text-sm transition-all ${
                        bathroomsCount === num
                          ? 'bg-emerald-700 text-white shadow-md'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {num === 4 ? '+۴' : num}
                    </ChoiceCard>
                  ))}
                </div>
              </div>
            </div>

            </>}
            {/* Cleaner Gender */}
            <div>
              <span id={`${fieldId}-gender`} className="block text-xs font-bold text-slate-700 mb-2">
                ۳. اولویت جنسیت متخصص:
              </span>
              <div role="radiogroup" aria-labelledby={`${fieldId}-gender`} className="grid grid-cols-3 gap-2">
                {([
                  { id: 'female', label: 'نظافتچی خانم' },
                  { id: 'male', label: 'نظافتچی آقا' },
                  { id: 'no-pref', label: 'اولویت ندارد' },
                ] as const).map((g) => (
                  <ChoiceCard
                    key={g.id}
                    type="radio"
                    name={`${fieldId}-gender`}
                    checked={cleanerGender === g.id}
                    onChange={() => setCleanerGender(g.id)}
                    className={`flex items-center justify-center text-center py-2 px-3 text-xs font-bold rounded-xl border transition-all ${
                      cleanerGender === g.id
                        ? 'bg-white border-emerald-600 text-emerald-900'
                        : 'bg-white border-slate-200 text-slate-700'
                    }`}
                  >
                    {g.label}
                  </ChoiceCard>
                ))}
              </div>
            </div>


          </div>

          {/* Live Summary & Checkout Card (5 cols) */}
          <div className="lg:col-span-5 sticky top-28">
            <div className="bg-gradient-to-b from-slate-900 to-slate-950 text-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-slate-800 space-y-6">
              
              {/* Header */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                <div className="text-right">
                  <h3 className="text-lg font-black text-white">
                    {DEMO_MODE ? 'برآورد هزینه (آزمایشی)' : 'برآورد هزینه'}
                  </h3>
                  <p className="text-xs text-white/65">
                    محاسبه بر اساس پارامترهای انتخابی شما
                  </p>
                </div>
                <div className="bg-emerald-500/20 text-emerald-400 p-2 rounded-xl">
                  <Sparkles className="w-5 h-5" />
                </div>
              </div>

              {/* Specs breakdown */}
              <div className="space-y-3 text-xs text-white/80">
                <div className="flex justify-between items-center py-1 border-b border-slate-800/60">
                  <span>خدمت انتخاب‌شده:</span>
                  <span className="font-bold text-white">{currentService.title}</span>
                </div>
                
                {!isStairs && <div className="flex justify-between items-center py-1 border-b border-slate-800/60">
                  <span>مدت زمان تخمینی پیشنهادی</span>
                  <span className="font-bold font-mono text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-800">
                    {recommendedHours} ساعت کاری
                  </span>
                </div>}

                {calculation && <div className="flex justify-between items-center py-1 border-b border-slate-800/60">
                  <span>هزینه پایه زمان ({recommendedHours} ساعت):</span>
                  <span className="font-mono">{calculation.serviceBase.toLocaleString('fa-IR')} ت</span>
                </div>}

                {calculation && calculation.addonsTotal > 0 && (
                  <div className="flex justify-between items-center py-1 border-b border-slate-800/60">
                    <span>هزینه خدمات جانبی انتخابی:</span>
                    <span className="font-mono text-amber-300">+{calculation.addonsTotal.toLocaleString('fa-IR')} ت</span>
                  </div>
                )}

                {calculation && hasDetergentPackage && (
                  <div className="flex justify-between items-center py-1 border-b border-slate-800/60">
                    <span>پکیج مواد شوینده و دستمال:</span>
                    <span className="font-mono text-teal-300">+{calculation.detergentCost.toLocaleString('fa-IR')} ت</span>
                  </div>
                )}

              </div>

              {/* Total final amount */}
              <div className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700/80 flex items-center justify-between">
                <div className="text-right">
                  <span className="text-xs text-white/65 block">{DEMO_COPY.provisionalPriceLabel}:</span>
                  {total === undefined ? <p className="text-xs text-white/80">{QUOTE_PENDING_TEXT}</p> : <div className="flex items-baseline gap-1 mt-1">
                    <span className="text-3xl font-black text-emerald-400 font-mono tracking-tight">
                      {total.toLocaleString('fa-IR')}
                    </span>
                    <span className="text-xs text-white/80">{serverPrice.quote && serverPrice.quote.currencyUnit !== 'toman' ? serverPrice.quote.currencyUnit : 'تومان'}</span>
                  </div>}
                  {(Boolean(serverPrice.error) || serverPrice.availabilityMessage) && (
                    <p role="status" className="text-xs text-white/80">{serverPrice.availabilityMessage || quoteErrorText(serverPrice.error)}</p>
                  )}
                </div>
                <div className="text-left text-[11px] text-amber-200 bg-amber-950/60 border border-amber-800/60 px-2 py-1 rounded-lg">
                  <span>{DEMO_MODE ? 'برآورد آزمایشی' : 'مبلغ از سرور پاکشو'}</span>
                </div>
              </div>

              {/* Action Button */}
              <button
                onClick={handleBook}
                className="w-full flex items-center justify-center gap-2 py-3.5 px-4 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black rounded-2xl shadow-lg shadow-emerald-500/20 transition-all cursor-pointer text-sm sm:text-base active:scale-98"
              >
                <span>{DEMO_MODE ? 'ادامه در فرم آزمایشی رزرو' : 'ادامه و ثبت درخواست'}</span>
                <ArrowLeft className="w-5 h-5" />
              </button>

              <div className="space-y-1.5 pt-1 text-center">
                <ProvisionalPriceNote textClassName="text-white/65" />
              </div>

            </div>
          </div>

        </div>

      </div>
    </section>
  );
};
