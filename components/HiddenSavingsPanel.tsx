"use client";

import Icon, { type IconName } from "@/components/Icon";
import { useState, useMemo } from "react";
import {
  calculateHiddenSavings,
  SUPPORTED_CITIES,
  TAX_BRACKET_OPTIONS,
  DISABILITY_LEVEL_OPTIONS,
  type DisabilityLevel,
  type TaxBracket,
  type HiddenSavingsInput,
} from "@/lib/hiddenSavingsCalculator";

interface HiddenSavingsPanelProps {
  /** 是否符合長照資格（CMS 2+） */
  hasLongTermCareQualification: boolean;
  /** 每月長照支出（自付額），用於計算淨現金流 */
  monthlyOutOfPocket: number;
  /** 每月政府補助 */
  monthlyGovSubsidy: number;
}

function formatMoney(amount: number) {
  return new Intl.NumberFormat("zh-TW", {
    style: "currency",
    currency: "TWD",
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

function LedgerRow({ label, value, strong }: { label: React.ReactNode; value: string; strong?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-4 min-h-[44px] border-b border-hairline">
      <span className="text-[14px] text-ink">{label}</span>
      <span className={`tabular-nums whitespace-nowrap ${strong ? "text-[17px] font-bold text-ink" : "text-[15px] font-semibold text-subsidy"}`}>{value}</span>
    </div>
  );
}

export default function HiddenSavingsPanel({
  hasLongTermCareQualification,
  monthlyOutOfPocket,
  monthlyGovSubsidy,
}: HiddenSavingsPanelProps) {
  // ====== 使用者輸入狀態 ======
  const [age, setAge] = useState(75);
  const [isIndigenous, setIsIndigenous] = useState(false);
  const [city, setCity] = useState("台北市");
  const [disabilityLevel, setDisabilityLevel] = useState<DisabilityLevel>("none");
  const [isStillInsuredByLabor, setIsStillInsuredByLabor] = useState(false);
  const [hasVehicle, setHasVehicle] = useState(false);
  const [taxBracket, setTaxBracket] = useState<TaxBracket>(0.12);
  const [isClaiming, setIsClaiming] = useState(true);

  // ====== 展開/收合狀態 ======
  const [isFormExpanded, setIsFormExpanded] = useState(false);
  const [expandedSection, setExpandedSection] = useState<number | null>(null);

  // ====== 計算 ======
  const input: HiddenSavingsInput = useMemo(() => ({
    elderly: {
      age,
      isIndigenous,
      city,
      disabilityLevel,
      hasLongTermCareQualification,
      isStillInsuredByLabor,
      hasVehicleUnder2400cc: hasVehicle,
    },
    taxPayer: {
      taxBracket,
      isClaiming,
    },
  }), [age, isIndigenous, city, disabilityLevel, hasLongTermCareQualification, isStillInsuredByLabor, hasVehicle, taxBracket, isClaiming]);

  const savings = useMemo(() => calculateHiddenSavings(input), [input]);

  // ====== 淨現金流計算 ======
  const yearlyExpense = monthlyOutOfPocket * 12;
  const yearlySubsidy = monthlyGovSubsidy * 12;
  const netYearlyCost = yearlyExpense - savings.totalYearlySavings;
  const netMonthlyCost = Math.round(netYearlyCost / 12);

  // ====== 四大類數據 ======
  const categories = [
    {
      icon: "hospital" as IconName,
      title: "健保費減免",
      yearlyAmount: savings.nhiTotalYearly,
      details: (
        <div>
          {savings.nhiAgeSavingsMonthly > 0 && (
            <LedgerRow label={`年齡減免（${city}地方政府補助）`} value={`${formatMoney(savings.nhiAgeSavingsMonthly)}/月`} />
          )}
          {savings.nhiDisabilitySavingsMonthly > 0 && (
            <LedgerRow label="身障減免（中央政府補助）" value={`${formatMoney(savings.nhiDisabilitySavingsMonthly)}/月`} />
          )}
          {savings.nhiTotalYearly > 0 ? (
            <p className="text-[12px] text-ink2 pt-3">
              年齡減免與身障減免取較高者計算，每年可省 {formatMoney(savings.nhiTotalYearly)}
            </p>
          ) : (
            <p className="text-[13px] text-ink2 py-2">健保補助要看投保類別、眷口和地方資格，這裡不算固定金額。</p>
          )}
        </div>
      ),
    },
    {
      icon: "briefcase" as IconName,
      title: "勞保/國保減免",
      yearlyAmount: savings.laborInsuranceTotalYearly,
      details: (
        <div>
          {savings.laborInsuranceSavingsMonthly > 0 && (
            <LedgerRow label="國民年金保費減免" value={`${formatMoney(savings.laborInsuranceSavingsMonthly)}/月`} />
          )}
          {savings.laborDisabilityBenefitAlert && (
            <p className="text-[14px] text-outOfPocket font-medium py-3 leading-relaxed">
              <Icon name="alert" size={15} className="inline-block mr-1 align-[-2px]" /> 長輩失能時還在勞保加保期間，先看看能不能申請「勞保失能給付」（一次金或年金），可能有數十萬元。
            </p>
          )}
          {savings.laborInsuranceTotalYearly === 0 && !savings.laborDisabilityBenefitAlert && (
            <p className="text-[13px] text-ink2 py-2">長輩無身障證明，不適用保費減免</p>
          )}
        </div>
      ),
    },
    {
      icon: "chart" as IconName,
      title: "報稅扣除額",
      yearlyAmount: savings.taxActualSaving,
      details: (
        <div>
          {savings.taxDependentExemption > 0 && (
            <LedgerRow label={`扶養親屬免稅額${age >= 70 ? "（70歲以上加碼）" : ""}`} value={formatMoney(savings.taxDependentExemption)} />
          )}
          {savings.taxDisabilityDeduction > 0 && (
            <LedgerRow label="身心障礙特別扣除額" value={formatMoney(savings.taxDisabilityDeduction)} />
          )}
          {savings.taxLongTermCareDeduction > 0 && (
            <LedgerRow label="長期照顧特別扣除額" value={formatMoney(savings.taxLongTermCareDeduction)} />
          )}
          {savings.taxTotalDeduction > 0 && (
            <>
              <LedgerRow label="扣除總額" value={formatMoney(savings.taxTotalDeduction)} strong />
              <p className="text-[13px] text-ink2 pt-3">
                用你選的稅率估算，最多可少繳{" "}
                <strong className="text-brand">{formatMoney(savings.taxActualSaving)}</strong>
              </p>
            </>
          )}
          {savings.taxTotalDeduction === 0 && (
            <p className="text-[13px] text-ink2 py-2">勾選「子女有列報扶養長輩」後，才會算稅務減免</p>
          )}
          <p className="text-[12px] text-ink2 pt-2">免稅額與扣除額用 115 年度（2026 年所得）標準：免稅額 101,000 元，滿 70 歲加碼至 151,500 元僅限本人、配偶及受扶養直系尊親屬；身心障礙特別扣除額 227,000 元。</p>
          {hasLongTermCareQualification && taxBracket >= 0.2 && (
            <p className="text-[12px] text-ink2 pt-2">適用稅率達 20% 時，長照特別扣除額受排富條款限制，本試算已不計入該 18 萬元。</p>
          )}
          {hasLongTermCareQualification && taxBracket < 0.2 && (
            <p className="text-[12px] text-ink2 pt-2">選股利 28% 分開計稅，或基本所得額超過法定門檻，也可能用不到長照扣除額；這兩項這裡沒問。</p>
          )}
        </div>
      ),
    },
    {
      icon: "car" as IconName,
      title: "日常生活減免",
      yearlyAmount:
        savings.vehicleTaxSavingsYearly +
        savings.seniorCardMonthly * 12 +
        Math.round(savings.assistiveDeviceQuota / 3),
      details: (
        <div>
          {savings.vehicleTaxSavingsYearly > 0 && (
            <LedgerRow label="汽車牌照稅免徵（2400cc 以下）" value={`${formatMoney(savings.vehicleTaxSavingsYearly)}/年`} />
          )}
          {savings.seniorCardMonthly > 0 && (
            <LedgerRow label={`敬老卡/愛心卡（${city}）`} value={`${formatMoney(savings.seniorCardMonthly)}/月`} />
          )}
          {savings.parkingBenefit && (
            <p className="flex items-start gap-2 text-[14px] text-ink py-2">
              <span className="text-brand shrink-0 mt-0.5" aria-hidden="true"><Icon name="check" size={16} /></span>
              <span>身障停車位識別證（公有停車場前幾小時免費或半價）</span>
            </p>
          )}
          {savings.assistiveDeviceQuota > 0 && (
            <LedgerRow label="輔具及無障礙修繕" value={`${formatMoney(savings.assistiveDeviceQuota)}/3年`} />
          )}
          {savings.vehicleTaxSavingsYearly === 0 && savings.seniorCardMonthly === 0 && !savings.parkingBenefit && savings.assistiveDeviceQuota === 0 && (
            <p className="text-[13px] text-ink2 py-2">敬老卡、健保和牌照稅要看地方和個案資格，沒確認的金額不算進省下總額。</p>
          )}
        </div>
      ),
    },
  ];

  return (
    <section className="bg-blockgreen -mx-4 px-4 py-7 mb-8">
      <div className="max-w-3xl mx-auto">
        {/* ====== HEADER ====== */}
        <div className="flex items-center gap-3 mb-2">
          <span className="text-brand"><Icon name="sparkles" size={28} /></span>
          <h3 className="text-[24px] font-bold text-ink tracking-tight">
            隱形省下的錢
          </h3>
        </div>
        <p className="text-[15px] text-ink2 mb-6">
          輸入長輩年齡、縣市和稅率，算出健保、勞保、報稅和日常減免每年能省多少。
        </p>

        {/* ====== 總金額預覽 ====== */}
        <div className="mb-8">
          <p className="text-[14px] text-ink2">每年可省下</p>
          <p className="text-[44px] leading-[1.1] font-bold text-subsidy tabular-nums mb-4">
            {formatMoney(savings.totalYearlySavings)}
          </p>
          <div>
            <div className="flex items-baseline justify-between gap-4 min-h-[48px] border-b border-hairline">
              <span className="text-[15px] text-ink">相當於每月</span>
              <span className="text-[20px] font-bold text-subsidy tabular-nums">{formatMoney(savings.totalMonthlySavings)}</span>
            </div>
            {monthlyOutOfPocket > 0 && (
              <>
                <div className="flex items-baseline justify-between gap-4 min-h-[48px] border-b border-hairline">
                  <span className="text-[15px] text-ink">每月長照自付額</span>
                  <span className="text-[16px] text-outOfPocket tabular-nums">{formatMoney(monthlyOutOfPocket)}</span>
                </div>
                <div className="flex items-baseline justify-between gap-4 min-h-[48px] border-b border-hairline">
                  <span className="text-[15px] text-ink">每月隱形省下</span>
                  <span className="text-[16px] text-subsidy tabular-nums">-{formatMoney(savings.totalMonthlySavings)}</span>
                </div>
                <div className="flex items-baseline justify-between gap-4 min-h-[56px]">
                  <span className="text-[16px] font-semibold text-ink">每月平均負擔（全年減免攤提後）</span>
                  <span className="text-[28px] font-bold text-brand tabular-nums">
                    {formatMoney(Math.max(0, netMonthlyCost))}
                  </span>
                </div>
                <p className="text-[12px] text-ink2 mt-2">
                  這是全年減免平均攤到每月的估算，不是每月實付現金；每月實付仍是 {formatMoney(monthlyOutOfPocket)}。稅務減免要到隔年 5 月報稅時才反映。
                </p>
              </>
            )}
          </div>
        </div>

        {/* ====== 快速設定表單 ====== */}
        <div className="mb-6">
          <button
            onClick={() => setIsFormExpanded(!isFormExpanded)}
            aria-expanded={isFormExpanded}
            className="w-full flex items-center justify-between gap-3 min-h-[56px] border-b border-hairline"
          >
            <span className="flex items-center gap-2 text-left">
              <span className="text-brand"><Icon name="gear" size={18} /></span>
              <span className="text-[16px] font-bold text-ink">設定長輩與稅務資料</span>
              <span className="text-[13px] text-ink2">
                {age}歲 · {city} · 稅率{Math.round(taxBracket * 100)}%
              </span>
            </span>
            <span className={`text-ink3 text-[18px] transition-transform duration-300 shrink-0 ${isFormExpanded ? "rotate-180" : ""}`} aria-hidden="true">
              ▾
            </span>
          </button>

          <div className={`overflow-hidden transition-all duration-300 ${isFormExpanded ? "max-h-[2000px] opacity-100" : "max-h-0 opacity-0"}`}>
            <div className="pt-4 space-y-4">
              {/* 第一列：年齡 + 縣市 */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[14px] font-semibold text-ink mb-2" htmlFor="hs-age">長輩年齡</label>
                  <input
                    id="hs-age"
                    type="number"
                    value={age}
                    onChange={(e) => setAge(Math.max(0, Math.min(120, Number(e.target.value))))}
                    className="w-full min-h-[52px] bg-field border border-fieldborder rounded-[12px] px-4 text-[16px] font-bold text-ink tabular-nums focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
                  />
                </div>
                <div>
                  <label className="block text-[14px] font-semibold text-ink mb-2" htmlFor="hs-city">設籍縣市</label>
                  <select
                    id="hs-city"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full min-h-[52px] bg-field border border-fieldborder rounded-[12px] px-4 text-[15px] text-ink focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
                  >
                    {SUPPORTED_CITIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* 第二列：身障等級 + 稅率 */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[14px] font-semibold text-ink mb-2" htmlFor="hs-disability">身心障礙等級</label>
                  <select
                    id="hs-disability"
                    value={disabilityLevel}
                    onChange={(e) => setDisabilityLevel(e.target.value as DisabilityLevel)}
                    className="w-full min-h-[52px] bg-field border border-fieldborder rounded-[12px] px-4 text-[15px] text-ink focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
                  >
                    {DISABILITY_LEVEL_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[14px] font-semibold text-ink mb-2" htmlFor="hs-tax">子女適用稅率</label>
                  <select
                    id="hs-tax"
                    value={taxBracket}
                    onChange={(e) => setTaxBracket(Number(e.target.value) as TaxBracket)}
                    className="w-full min-h-[52px] bg-field border border-fieldborder rounded-[12px] px-4 text-[15px] text-ink focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
                  >
                    {TAX_BRACKET_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}（{opt.description}）
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* 第三列：勾選項 */}
              <div>
                <label className="flex items-center gap-3 cursor-pointer min-h-[52px] border-b border-hairline">
                  <input
                    type="checkbox"
                    checked={isIndigenous}
                    onChange={(e) => setIsIndigenous(e.target.checked)}
                    className="w-6 h-6 accent-[#d97722] shrink-0"
                  />
                  <span className="text-[14px] text-ink">長輩是原住民（只提醒資格，不算健保金額）</span>
                </label>

                <label className="flex items-center gap-3 cursor-pointer min-h-[52px] border-b border-hairline">
                  <input
                    type="checkbox"
                    checked={isClaiming}
                    onChange={(e) => setIsClaiming(e.target.checked)}
                    className="w-6 h-6 accent-[#d97722] shrink-0"
                  />
                  <span className="text-[14px] text-ink">子女有列報扶養長輩</span>
                </label>

                <label className="flex items-center gap-3 cursor-pointer min-h-[52px] border-b border-hairline">
                  <input
                    type="checkbox"
                    checked={isStillInsuredByLabor}
                    onChange={(e) => setIsStillInsuredByLabor(e.target.checked)}
                    className="w-6 h-6 accent-[#d97722] shrink-0"
                  />
                  <span className="text-[14px] text-ink">長輩失能時仍在勞保加保期間</span>
                </label>

                <label className="flex items-center gap-3 cursor-pointer min-h-[52px]">
                  <input
                    type="checkbox"
                    checked={hasVehicle}
                    onChange={(e) => setHasVehicle(e.target.checked)}
                    className="w-6 h-6 accent-[#d97722] shrink-0"
                  />
                  <span className="text-[14px] text-ink">同戶有 2400cc 以下汽車（還要確認車主、駕照和同戶條件；不算金額）</span>
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* ====== 四大類明細 ====== */}
        <div>
          {categories.map((cat, idx) => {
            const isOpen = expandedSection === idx;
            return (
              <div key={idx} className="border-b border-hairline">
                <button
                  onClick={() => setExpandedSection(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center justify-between gap-3 min-h-[60px] py-3"
                >
                  <span className="flex items-center gap-3">
                    <span className="text-brand shrink-0"><Icon name={cat.icon} size={22} /></span>
                    <span className="text-[16px] font-bold text-ink">{cat.title}</span>
                  </span>
                  <span className="flex items-center gap-3 shrink-0">
                    {cat.yearlyAmount > 0 && (
                      <span className="text-[15px] font-bold text-subsidy tabular-nums">
                        {formatMoney(cat.yearlyAmount)}/年
                      </span>
                    )}
                    <span className={`text-ink3 text-[16px] transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`} aria-hidden="true">
                      ▾
                    </span>
                  </span>
                </button>
                <div className={`overflow-hidden transition-all duration-300 ${isOpen ? "max-h-[600px] opacity-100" : "max-h-0 opacity-0"}`}>
                  <div className="pb-4">
                    {cat.details}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* ====== 提醒文字 ====== */}
        <p className="text-[12px] text-ink2 leading-relaxed mt-5">
          * 稅務和國保用 2026 年中央標準；地方健保、敬老卡、停車和牌照稅資格沒確認，不算進省下總額。
          實際少繳多少，以綜合所得稅申報和國稅局核定為準。
        </p>
      </div>
    </section>
  );
}
