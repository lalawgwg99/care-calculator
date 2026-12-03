"use client";

import { useState } from "react";
import { type CareType, getCareTypeName } from "@/lib/careLogic";
import { type ConditionId, CONDITION_PROFILES, getAdditionalMonthlyCost } from "@/lib/conditionProfiles";
import CareTimeline from "@/components/CareTimeline";
import FacilityChecklist from "@/components/FacilityChecklist";
import HiddenSavingsPanel from "@/components/HiddenSavingsPanel";
import InsuranceAddon from "@/components/InsuranceAddon";
import LegalNavigator from "@/components/LegalNavigator";
import { SITE_URL } from "@/lib/site";
import Icon from "@/components/Icon";
import {
  ASSISTIVE_DEVICE_GROUPS,
  FOREIGN_CAREGIVER_2026,
  POLICY_SOURCES,
  POLICY_VERSION,
  TRANSPORT_REGIONS,
  type AssistiveDeviceGroup,
  type TransportRegion,
} from "@/lib/policyData";

declare global {
  interface Window { gtag?: (...args: unknown[]) => void; }
}

interface FinancialReportProps {
  careType: CareType;
  monthlyGovSubsidy: number;
  monthlyOutOfPocket: number;
  shoppingCartTotal?: number;
  assistiveDeviceQuota?: number;
  selectedConditions?: ConditionId[];
  cmsLevel?: number;
  transportRegion?: TransportRegion;
  assistiveDeviceGroup?: AssistiveDeviceGroup;
}

// True cost breakdown for foreign caregiver (real-world numbers from labor ministry)
const FOREIGN_CAREGIVER_REAL_COSTS = [
  { label: "契約月薪（新聘／續轉聘基準）", amount: FOREIGN_CAREGIVER_2026.contractMonthlyWage },
  { label: "就業安定費（一般家庭看護工）", amount: FOREIGN_CAREGIVER_2026.employmentStabilityFee },
  { label: "健保費（2026 第一級雇主負擔估算）", amount: FOREIGN_CAREGIVER_2026.employerNhiEstimate },
  { label: "休假日工作加給估算（每月 4 日）", amount: 2668 },
  { label: "仲介費月攤+機票費月攤", amount: 800 },
];
const FOREIGN_REAL_MONTHLY = FOREIGN_CAREGIVER_REAL_COSTS.reduce((s, i) => s + i.amount, 0);

// 住宿式機構實際費用明細（合計 45,000，與 lib/careLogic.ts 機構平均月費一致）
const INSTITUTION_REAL_COSTS = [
  { label: "機構基本月費（含住宿、三餐）", amount: 31000 },
  { label: "護理照顧費", amount: 8000 },
  { label: "日常耗材（尿布、護墊等）", amount: 4000 },
  { label: "其他雜費（洗衣、理髮、代購）", amount: 2000 },
];
const INSTITUTION_REAL_MONTHLY = INSTITUTION_REAL_COSTS.reduce((s, i) => s + i.amount, 0);

function formatMoney(amount: number) {
  return new Intl.NumberFormat("zh-TW", {
    style: "currency",
    currency: "TWD",
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export default function FinancialReport({
  careType,
  monthlyGovSubsidy,
  monthlyOutOfPocket,
  shoppingCartTotal,
  assistiveDeviceQuota = 0,
  selectedConditions = [],
  cmsLevel,
  transportRegion = "region1",
  assistiveDeviceGroup = "group1",
}: FinancialReportProps) {
  const [familyMembers, setFamilyMembers] = useState(1);
  const [elderlyAssets, setElderlyAssets] = useState(0);
  const [showOpportunityCost, setShowOpportunityCost] = useState(false);
  const [monthlyIncome, setMonthlyIncome] = useState(45000);
  const [showForeignBreakdown, setShowForeignBreakdown] = useState(false);
  const [showInstitutionBreakdown, setShowInstitutionBreakdown] = useState(false);

  const isForeignCaregiver = careType === "foreign-caregiver";
  const isInstitution = careType === "institution";

  // Use real total cost for foreign caregiver
  const actualMonthlyPaid =
    shoppingCartTotal !== undefined ? shoppingCartTotal : monthlyOutOfPocket;
  const foreignExtraMonthly = isForeignCaregiver
    ? Math.max(0, FOREIGN_REAL_MONTHLY - actualMonthlyPaid)
    : 0;
  const totalMonthlyBurden = actualMonthlyPaid + foreignExtraMonthly;

  const months = 60;
  const total5YearPaid = totalMonthlyBurden * months;
  const total5YearGov = monthlyGovSubsidy * months;

  // Elderly assets deduction
  const elderlyAssetsCover = Math.min(elderlyAssets, total5YearPaid);
  const familyNet5Year = Math.max(0, total5YearPaid - elderlyAssetsCover);
  const monthsFromAssets = totalMonthlyBurden > 0 ? Math.floor(elderlyAssets / totalMonthlyBurden) : 0;

  // Per-person after elderly assets cover
  const perPersonMonthly = familyMembers > 0
    ? Math.round(familyNet5Year / months / familyMembers)
    : totalMonthlyBurden;

  // Opportunity cost (quit job)
  const quitJobLoss5Year = monthlyIncome * months;
  const savingFromNotQuitting = quitJobLoss5Year - total5YearPaid;
  const extraConditionMonthlyCost = getAdditionalMonthlyCost(selectedConditions);
  const adjustedMonthlyBurden = totalMonthlyBurden + extraConditionMonthlyCost;
  const adjustedPerPersonMonthly = Math.max(
    0,
    familyMembers > 0
      ? Math.round((adjustedMonthlyBurden * months - elderlyAssetsCover) / months / familyMembers)
      : adjustedMonthlyBurden
  );
  const burdenRatio = monthlyIncome > 0 ? adjustedPerPersonMonthly / monthlyIncome : 0;
  const burdenLevel = burdenRatio <= 0.2
    ? { label: "負擔可控", textClass: "text-subsidy", note: "以目前設定，家庭分攤壓力在可控區間。" }
    : burdenRatio <= 0.35
    ? { label: "負擔偏高", textClass: "text-brand", note: "建議調整服務組合，優先降低固定月支出。" }
    : { label: "負擔高壓", textClass: "text-outOfPocket", note: "建議重新配置方案或提高分攤人數，避免長期財務風險。" };

  const actionItems = [
    "先用目前方案執行 1 個月，核對實際帳單與試算差異。",
    familyMembers > 1
      ? `與家人確認每人每月分攤 ${formatMoney(Math.max(0, adjustedPerPersonMonthly))} 是否可行。`
      : "建議增加家庭分攤者，降低單一照顧者長期壓力。",
    extraConditionMonthlyCost > 0
      ? `已含疾病相關額外支出 ${formatMoney(extraConditionMonthlyCost)}/月，建議納入家庭固定預算。`
      : "若後續出現新疾病照顧需求，請即時回來更新估算。",
  ];

  return (
    <div className="w-full">
      {/* 資料版本說明：純文字＋髮絲線 */}
      <div className="text-[13px] text-ink2 border-b border-hairline pb-5 mb-8">
        <div className="font-bold text-ink mb-1">資料版本 {POLICY_VERSION}・可追溯官方來源</div>
        <p className="leading-relaxed">
          交通採 {TRANSPORT_REGIONS[transportRegion].label}（每月 {TRANSPORT_REGIONS[transportRegion].monthlyQuota.toLocaleString()} 元）；
          輔具採 {ASSISTIVE_DEVICE_GROUPS[assistiveDeviceGroup].label}（3 年 {ASSISTIVE_DEVICE_GROUPS[assistiveDeviceGroup].threeYearQuota.toLocaleString()} 元）。
          <a href={POLICY_SOURCES.longTermCare} target="_blank" rel="noopener noreferrer" className="ml-1 font-semibold text-brand underline underline-offset-2">官方額度表</a>
        </p>
      </div>

      {/* 結論摘要：整段色塊，焦點數字 44px */}
      <section className="bg-blockcool -mx-4 px-4 py-8 mb-10">
        <div className="max-w-3xl mx-auto">
          <p className="text-[12px] tracking-[0.14em] text-ink2 mb-1">結論先看</p>
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-6">
            <h2 className="text-[26px] sm:text-[30px] font-bold tracking-tight text-ink">
              {getCareTypeName(careType)} 財務決策摘要
            </h2>
            <span className={`text-[15px] font-bold ${burdenLevel.textClass}`}>
              {burdenLevel.label}
            </span>
          </div>
          <p className="text-[14px] text-ink2">家庭每月總支出</p>
          <p className="text-[44px] leading-[1.1] font-bold text-ink tabular-nums mb-5">
            {formatMoney(adjustedMonthlyBurden)}
          </p>
          <div>
            <div className="flex items-baseline justify-between gap-4 min-h-[48px] border-b border-hairline">
              <span className="text-[15px] text-ink">每人月分攤（含疾病）</span>
              <span className="text-[20px] font-bold text-ink tabular-nums">{formatMoney(Math.max(0, adjustedPerPersonMonthly))}</span>
            </div>
            <div className="flex items-baseline justify-between gap-4 min-h-[48px]">
              <span className="text-[15px] text-ink">5 年家庭總支出</span>
              <span className="text-[20px] font-bold text-ink tabular-nums">{formatMoney(total5YearPaid + extraConditionMonthlyCost * months)}</span>
            </div>
          </div>
          <p className="text-[14px] text-ink2 mt-4 mb-3">{burdenLevel.note}</p>
          <ul className="space-y-1.5">
            {actionItems.map((item) => (
              <li key={item} className="flex items-start text-[14px] text-ink leading-snug">
                <span className="mr-2 text-brand shrink-0" aria-hidden="true">•</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className="mb-6">
        <h2 className="text-[28px] sm:text-[32px] font-bold tracking-tight text-ink mb-2">
          5 年財務總覽
        </h2>
        <p className="text-[16px] text-ink2">
          以平均 5 年的照顧期計算，這是你家庭未來的財務總覽。
        </p>
      </div>

      {/* ====== MAIN REPORT ====== */}
      <div className="mb-10">
        <div className="flex items-baseline justify-between gap-4 pb-4 border-b border-hairline">
          <div>
            <div className="text-[12px] text-ink2 mb-0.5 tracking-[0.1em]">選擇方案</div>
            <div className="text-[20px] font-bold text-ink">{getCareTypeName(careType)}</div>
          </div>
          <div className="text-right">
            <div className="text-[12px] text-ink2 mb-0.5 tracking-[0.1em]">計算區間</div>
            <div className="text-[20px] font-bold text-ink">5 年（60 期）</div>
          </div>
        </div>

        <div className="py-5 border-b border-hairline">
          <div className="text-[16px] font-semibold text-outOfPocket mb-1">家庭 5 年總支出（你要付的）</div>
          <div className="text-[13px] text-ink2 mb-2">
            月自付 {formatMoney(totalMonthlyBurden)}
            {isForeignCaregiver && "（含外看真實成本）"}
            {shoppingCartTotal !== undefined && "（依你在購物車自訂的服務組合）"}
          </div>
          <div className="text-[36px] font-bold text-outOfPocket tabular-nums">
            {formatMoney(total5YearPaid)}
          </div>
        </div>
        <div className="py-5 border-b border-hairline">
          <div className="text-[16px] font-semibold text-subsidy mb-1">政府 5 年總補助（政府幫你付的）</div>
          <div className="text-[13px] text-ink2 mb-2">包含照顧、接送、喘息額度；金額為補助額度上限，服務費用超出額度部分需全額自費</div>
          <div className="text-[36px] font-bold text-subsidy tabular-nums">
            {formatMoney(total5YearGov)}
          </div>
        </div>
      </div>

          {/* Foreign caregiver real cost breakdown */}
          {isForeignCaregiver && (
            <div className="mb-10">
              <button
                onClick={() => setShowForeignBreakdown(!showForeignBreakdown)}
                aria-expanded={showForeignBreakdown}
                className="w-full flex items-center justify-between min-h-[56px] border-b border-hairline"
              >
                <span className="flex items-center gap-2 text-[17px] font-bold text-ink">
                  <span className="text-brand"><Icon name="receipt" size={20} /></span>
                  外籍看護　真實月支出明細
                </span>
                <span className={`text-ink3 text-[22px] transition-transform duration-300 ${showForeignBreakdown ? "rotate-45" : ""}`} aria-hidden="true">+</span>
              </button>
              {showForeignBreakdown && (
                <div>
                  {FOREIGN_CAREGIVER_REAL_COSTS.map((item, i) => (
                    <div key={i} className="flex items-baseline justify-between gap-4 min-h-[48px] border-b border-hairline">
                      <span className="text-[14px] text-ink">{item.label}</span>
                      <span className="text-[15px] font-semibold text-ink tabular-nums">{formatMoney(item.amount)}</span>
                    </div>
                  ))}
                  <div className="flex items-baseline justify-between gap-4 min-h-[52px]">
                    <span className="text-[16px] font-bold text-ink">合計真實月支出</span>
                    <span className="text-[20px] font-bold text-ink tabular-nums">{formatMoney(FOREIGN_REAL_MONTHLY)}</span>
                  </div>
                  <p className="text-[12px] text-ink2 mt-1">
                    * 契約月薪與休假安排因個案而異；本試算以新聘／續轉聘月薪 $20,000，加上官方費率與上述透明假設估算。<a href={POLICY_SOURCES.foreignCaregiverWage} target="_blank" rel="noopener noreferrer" className="text-brand underline underline-offset-2">查看勞動部說明</a>
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Institution real cost breakdown */}
          {isInstitution && (
            <div className="mb-10">
              <button
                onClick={() => setShowInstitutionBreakdown(!showInstitutionBreakdown)}
                aria-expanded={showInstitutionBreakdown}
                className="w-full flex items-center justify-between min-h-[56px] border-b border-hairline"
              >
                <span className="flex items-center gap-2 text-[17px] font-bold text-ink">
                  <span className="text-brand"><Icon name="hospital" size={20} /></span>
                  住宿式機構　每月費用明細
                </span>
                <span className={`text-ink3 text-[22px] transition-transform duration-300 ${showInstitutionBreakdown ? "rotate-45" : ""}`} aria-hidden="true">+</span>
              </button>
              {showInstitutionBreakdown && (
                <div>
                  {INSTITUTION_REAL_COSTS.map((item, i) => (
                    <div key={i} className="flex items-baseline justify-between gap-4 min-h-[48px] border-b border-hairline">
                      <span className="text-[14px] text-ink">{item.label}</span>
                      <span className="text-[15px] font-semibold text-ink tabular-nums">{formatMoney(item.amount)}</span>
                    </div>
                  ))}
                  <div className="flex items-baseline justify-between gap-4 min-h-[48px] border-b border-hairline">
                    <span className="text-[15px] font-bold text-ink">機構每月總費用</span>
                    <span className="text-[17px] font-bold text-ink tabular-nums">{formatMoney(INSTITUTION_REAL_MONTHLY)}</span>
                  </div>
                  <div className="flex items-baseline justify-between gap-4 min-h-[48px] border-b border-hairline">
                    <span className="text-[14px] text-subsidy">政府每月補助</span>
                    <span className="text-[15px] font-semibold text-subsidy tabular-nums">-{formatMoney(monthlyGovSubsidy)}</span>
                  </div>
                  <div className="flex items-baseline justify-between gap-4 min-h-[52px]">
                    <span className="text-[16px] font-bold text-outOfPocket">家庭每月實付</span>
                    <span className="text-[20px] font-bold text-outOfPocket tabular-nums">{formatMoney(Math.max(0, INSTITUTION_REAL_MONTHLY - monthlyGovSubsidy))}</span>
                  </div>
                  <p className="text-[12px] text-ink2 mt-1">
                    * 各地機構收費不同，此為全國平均估算
                  </p>
                </div>
              )}

              {/* 住宿補助新制提醒（2026/9 起）：色塊帶 */}
              <section className="bg-blockamber -mx-4 px-4 py-7 mt-6">
                <div className="max-w-3xl mx-auto">
                  <div className="flex items-start gap-3">
                    <span className="text-brand shrink-0 mt-0.5"><Icon name="calendar" size={22} /></span>
                    <div>
                      <h4 className="text-[17px] font-bold text-ink mb-1.5">住宿補助新制提醒（2026/9 起）</h4>
                      <p className="text-[14px] text-ink2 leading-relaxed mb-2">
                        住宿式機構補助改為<strong className="text-ink">按月認列：每月 $15,000，全年最高 $180,000</strong>。
                        當月入住達該月日曆天數一半即認列 1 個月，不再需要全年累計 180 天。
                      </p>
                      <p className="text-[13px] text-ink2 leading-relaxed">
                        <strong className="text-ink">撥款時程：</strong>一年撥款兩次——1–8 月份預計 11 月底前核撥，9–12 月份預計隔年 1 月底前核撥。
                        追溯自 2026/1/1，2026/9/14 起開放申請。
                      </p>
                    </div>
                  </div>
                </div>
              </section>
            </div>
          )}

      {/* ====== DISEASE-SPECIFIC COSTS ====== */}
      {selectedConditions.length > 0 && (
        <section className="mb-10">
          <div className="flex items-center gap-3 mb-4">
            <span className="text-brand"><Icon name="stethoscope" size={26} /></span>
            <div>
              <h4 className="text-[18px] font-bold text-ink">疾病相關額外支出</h4>
              <p className="text-[13px] text-ink2">
                依你選擇的健康狀況，可能產生的額外費用
              </p>
            </div>
          </div>

          <div>
            {selectedConditions.map((condId) => {
              const profile = CONDITION_PROFILES[condId];
              if (!profile || profile.additionalCosts.length === 0) return null;
              return (
                <div key={condId} className="py-4 border-t border-hairline">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-ink2"><Icon name={profile.icon} size={18} /></span>
                    <span className="text-[15px] font-bold text-ink">{profile.name}</span>
                  </div>
                  <div>
                    {profile.additionalCosts.map((cost, i) => (
                      <div key={i} className="flex items-baseline justify-between gap-3 min-h-[44px] border-b border-hairline">
                        <span className="text-[14px] text-ink">
                          {cost.label}
                          <span className="text-ink3 ml-1.5 text-[12px]">{cost.note}</span>
                        </span>
                        <span className="text-[14px] font-semibold text-ink tabular-nums whitespace-nowrap">
                          {formatMoney(cost.monthlyEstimate)}/月
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {getAdditionalMonthlyCost(selectedConditions) > 0 && (
            <div className="flex items-baseline justify-between gap-4 min-h-[52px] border-t border-hairline">
              <span className="text-[15px] font-semibold text-ink">疾病額外月支出估算</span>
              <span className="text-[22px] font-bold text-brand tabular-nums">
                +{formatMoney(getAdditionalMonthlyCost(selectedConditions))}/月
              </span>
            </div>
          )}

          <p className="text-[12px] text-ink3 mt-3">
            * 以上為概估，實際費用因個案差異很大。此金額未計入前方的 5 年總支出中，僅供參考。
          </p>
        </section>
      )}

      {/* ====== DISEASE COMMUNICATION TIPS ====== */}
      {selectedConditions.length > 0 && (
        <section className="mb-10">
          <div className="flex items-center gap-3 mb-4">
            <span className="text-brand"><Icon name="chat" size={26} /></span>
            <h4 className="text-[18px] font-bold text-ink">跟長輩溝通的小提醒</h4>
          </div>
          <div>
            {selectedConditions.map((condId) => {
              const profile = CONDITION_PROFILES[condId];
              if (!profile || profile.communicationTips.length === 0) return null;
              return (
                <div key={condId} className="py-4 border-t border-hairline">
                  <div className="flex items-center gap-1.5 mb-2">
                    <span className="text-ink2"><Icon name={profile.icon} size={16} /></span>
                    <span className="text-[14px] font-semibold text-ink">{profile.name}</span>
                  </div>
                  <ul className="space-y-1.5">
                    {profile.communicationTips.map((tip, i) => (
                      <li key={i} className="flex items-start text-[14px] text-ink2 leading-relaxed">
                        <span className="text-brand mr-2 shrink-0" aria-hidden="true">•</span>
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ====== CARE TIMELINE (照顧時間軸) ====== */}
      {selectedConditions.length > 0 && (
        <CareTimeline selectedConditions={selectedConditions} currentCmsLevel={cmsLevel} />
      )}

      {/* ====== FACILITY CHECKLIST (機構檢核表) ====== */}
      {isInstitution && (
        <FacilityChecklist selectedConditions={selectedConditions} />
      )}

      {/* ====== ELDERLY ASSETS + FAMILY SPLIT ====== */}
      <section className="bg-blockwarm -mx-4 px-4 py-8 mb-10">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center gap-3 mb-5">
            <span className="text-brand"><Icon name="users" size={28} /></span>
            <div>
              <h4 className="text-[20px] font-bold text-ink">家庭財務規劃</h4>
              <p className="text-[13px] text-ink2">先用長輩的積蓄，不足再由子女平分。</p>
            </div>
          </div>

          {/* Elderly assets input */}
          <div className="mb-6">
            <label className="block text-[15px] font-semibold text-ink mb-2" htmlFor="elderly-assets">
              <Icon name="coins" size={15} className="inline-block mr-1 align-[-2px]" /> 長輩可動用的積蓄／退休金／保險
            </label>
            <div className="flex items-center gap-3">
              <span className="text-[16px] text-ink2 whitespace-nowrap">NT$</span>
              <input
                id="elderly-assets"
                type="number"
                value={elderlyAssets}
                onChange={(e) => { const n = Number(e.target.value); setElderlyAssets(Number.isFinite(n) ? Math.max(0, n) : 0); }}
                step={50000}
                min={0}
                className="flex-1 min-h-[52px] bg-field border border-fieldborder rounded-[12px] px-4 text-[17px] font-bold text-ink tabular-nums focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
                placeholder="0"
              />
            </div>
            {elderlyAssets > 0 && (
              <p className="text-[14px] text-ink mt-3">
                <Icon name="checkCircle" size={15} className="inline-block mr-1 align-[-2px] text-subsidy" /> 長輩的積蓄可支撐 <strong>{monthsFromAssets} 個月</strong>的費用
                {monthsFromAssets >= 60
                  ? "，5 年內子女無需分攤！"
                  : `，第 ${monthsFromAssets + 1} 個月後才需子女接手。`}
              </p>
            )}
          </div>

          {/* Siblings split */}
          <div>
            <div className="flex items-center gap-3 mb-3">
              <span className="text-[15px] font-semibold text-ink whitespace-nowrap">子女分攤人數</span>
              <div className="flex items-center">
                <button onClick={() => setFamilyMembers(Math.max(1, familyMembers - 1))} disabled={familyMembers <= 1} aria-label="減少分攤人數"
                  className="w-11 h-11 flex items-center justify-center text-[22px] text-brand disabled:text-ink3">−</button>
                <div className="w-8 text-center text-[20px] font-bold text-ink tabular-nums">{familyMembers}</div>
                <button onClick={() => setFamilyMembers(familyMembers + 1)} aria-label="增加分攤人數"
                  className="w-11 h-11 flex items-center justify-center text-[22px] text-brand">+</button>
              </div>
              <span className="text-[14px] text-ink2">人</span>
            </div>
            <div className="flex items-baseline justify-between gap-4 min-h-[56px] border-t border-hairline pt-3">
              <span className="text-[16px] text-ink">每人每月只要</span>
              <span className="text-[36px] font-bold text-brand tabular-nums">
                {formatMoney(perPersonMonthly)}
              </span>
            </div>
            {(familyMembers > 1 || elderlyAssets > 0) && (
              <p className="text-[12px] text-ink2 mt-2">
                子女 5 年共需負擔 {formatMoney(familyNet5Year)}
                {elderlyAssets > 0 && `（長輩已支付 ${formatMoney(elderlyAssetsCover)}）`}
                {familyMembers > 1 && ` ÷ ${familyMembers} 人`}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* ====== HIDDEN SAVINGS PANEL (隱形省下的錢) ====== */}
      <HiddenSavingsPanel
        hasLongTermCareQualification={true}
        monthlyOutOfPocket={totalMonthlyBurden}
        monthlyGovSubsidy={monthlyGovSubsidy}
      />

      {/* ====== INSURANCE ADDON (商業保險外掛) ====== */}
      <InsuranceAddon
        monthlyOutOfPocket={totalMonthlyBurden}
        monthlyGovSubsidy={monthlyGovSubsidy}
      />

      {/* ====== LEGAL NAVIGATOR (法律文件導航) ====== */}
      <LegalNavigator elderlyAssets={elderlyAssets} />

      {/* ====== OPPORTUNITY COST WARNING ====== */}
      <section className="mb-10">
        <button
          onClick={() => setShowOpportunityCost(!showOpportunityCost)}
          aria-expanded={showOpportunityCost}
          className="w-full flex items-center justify-between min-h-[64px] border-b border-hairline"
        >
          <span className="flex items-center gap-3 text-left">
            <span className="text-brand"><Icon name="alert" size={26} /></span>
            <span>
              <span className="block text-[17px] font-bold text-ink">考慮辭職自己照顧？</span>
              <span className="block text-[13px] text-ink2">先看看你可能沒算到的隱形代價</span>
            </span>
          </span>
          <span className={`text-ink3 text-[22px] transition-transform duration-300 ${showOpportunityCost ? "rotate-45" : ""}`} aria-hidden="true">+</span>
        </button>

        <div className={`overflow-hidden transition-all duration-300 ${showOpportunityCost ? "max-h-[800px] opacity-100" : "max-h-0 opacity-0"}`}>
          <div className="pt-5">
            <div className="mb-5">
              <label className="block text-[14px] font-semibold text-ink mb-2" htmlFor="monthly-income">你目前的月薪（辭職後的機會成本）</label>
              <div className="flex items-center gap-2">
                <span className="text-ink2">NT$</span>
                <input
                  id="monthly-income"
                  type="number"
                  value={monthlyIncome}
                  onChange={(e) => { const n = Number(e.target.value); setMonthlyIncome(Number.isFinite(n) ? Math.max(0, n) : 0); }}
                  step={5000}
                  min={0}
                  className="flex-1 min-h-[52px] bg-field border border-fieldborder rounded-[12px] px-4 text-[16px] font-bold text-ink tabular-nums focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
                />
                <span className="text-ink2">/月</span>
              </div>
            </div>

            <div>
              <div className="flex items-baseline justify-between gap-4 min-h-[52px] border-b border-hairline">
                <span className="text-[15px] text-outOfPocket font-medium">辭職 5 年薪水損失</span>
                <span className="text-[20px] font-bold text-outOfPocket tabular-nums">{formatMoney(quitJobLoss5Year)}</span>
              </div>
              <div className="flex items-baseline justify-between gap-4 min-h-[52px] border-b border-hairline">
                <span className="text-[15px] text-ink font-medium">若善用長照服務，5 年總支出</span>
                <span className="text-[20px] font-bold text-ink tabular-nums">{formatMoney(total5YearPaid)}</span>
              </div>
            </div>

            {savingFromNotQuitting > 0 && (
              <div className="py-5">
                <p className="text-[15px] font-bold text-ink mb-1">
                  不辭職，繼續上班 + 善用長照 2.0，5 年可多留住
                </p>
                <p className="text-[36px] font-bold text-subsidy tabular-nums">{formatMoney(savingFromNotQuitting)}</p>
                <p className="text-[13px] text-ink2 mt-2">
                  （薪水損失 − 長照自付費用 = 你真正可以保住的財富）
                </p>
              </div>
            )}

            <p className="text-[13px] text-ink2 leading-relaxed">
              <Icon name="bulb" size={14} className="inline-block mr-1 align-[-2px] text-brand" /> <strong className="text-ink">另外別忘了：</strong>辭職會中斷勞保年資，影響你未來的老年年金，
              以及不孝的標籤還沒算…善用政府長照資源，才是對全家最好的選擇。
            </p>
          </div>
        </div>
      </section>

      {/* ====== NEXT STEPS ====== */}
      <section id="next-steps" className="bg-blockgreen -mx-4 px-4 py-8 mb-8">
        <div className="max-w-3xl mx-auto">
          <h3 className="text-[20px] font-bold text-ink mb-4 flex items-center gap-2"><span className="text-subsidy"><Icon name="checkCircle" size={22} /></span> 算完了，接下來怎麼做？</h3>
          <div>
            {[
              {
                step: "1",
                title: "撥打長照專線",
                desc: "告知長輩狀況，預約照管專員到府評估",
                cta: (<span className="inline-flex items-center gap-1.5"><Icon name="phone" size={15} /> 1966（免費）</span>),
                href: "tel:1966",
              },
              {
                step: "2",
                title: "準備文件",
                desc: "身分證、診斷書或出院病摘、健保卡",
                cta: null,
                href: null,
              },
              {
                step: "3",
                title: "等待到府評估",
                desc: "約 1-2 週完成評估，再 1-3 週開始服務",
                cta: null,
                href: null,
              },
            ].map((item) => (
              <div key={item.step} className="flex items-start gap-4 min-h-[64px] py-3 border-b border-hairline last:border-b-0">
                <span className="text-[22px] font-bold text-brand shrink-0 leading-none mt-0.5" aria-hidden="true">
                  {item.step}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="text-[16px] font-semibold text-ink">{item.title}</div>
                  <div className="text-[13px] text-ink2 mt-0.5">{item.desc}</div>
                </div>
                {item.href && item.cta && (
                  <a
                    href={item.href}
                    className="shrink-0 inline-flex items-center min-h-[44px] px-5 rounded-full text-[15px] font-bold text-white bg-brand hover:bg-brandstrong transition-colors"
                  >
                    {item.cta}
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ====== ACTIONS ====== */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2 pb-4">
        {/* LINE 分享 */}
        <a
          href={`https://social-plugins.line.me/lineit/share?url=${encodeURIComponent(SITE_URL)}&text=${encodeURIComponent(
            `我用長照計算機試算了「${getCareTypeName(careType)}」的費用：\n政府每月補助 ${formatMoney(monthlyGovSubsidy)}，家庭自付約 ${formatMoney(totalMonthlyBurden)}/月\n5 年政府共補助 ${formatMoney(total5YearGov)} 🎉\n\n幫你也試算看看 👉 ${SITE_URL}\n長照專線 1966 免費諮詢`
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2.5 min-h-[52px] px-7 bg-[#06C755] text-white text-[16px] font-semibold rounded-full hover:bg-[#05b34c] transition-colors"
          onClick={() => window.gtag?.('event', 'report_shared', { method: 'line', care_type: careType })}
        >
          <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" xmlns="http://www.w3.org/2000/svg">
            <path d="M19.365 9.89c.50 0 .906.406.906.906s-.406.907-.906.907H17.78v1.047h1.585c.5 0 .906.406.906.907s-.406.906-.906.906H16.875a.906.906 0 0 1-.906-.906V9.89c0-.5.406-.906.906-.906h2.49zm-5.023 0c.5 0 .906.406.906.906v3.767a.906.906 0 0 1-1.812 0V9.89c0-.5.406-.906.906-.906zm-2.1 0c.5 0 .906.406.906.906v2.338l-1.835-2.867a.906.906 0 0 0-.78-.44.906.906 0 0 0-.906.906v3.767a.906.906 0 0 0 1.812 0v-2.328l1.835 2.867c.164.25.44.4.734.4h.027a.906.906 0 0 0 .906-.906V9.89a.906.906 0 0 0-.7-.882zm-4.53.906v3.767a.906.906 0 0 1-.905.906H5.22a.906.906 0 0 1 0-1.812h1.582V9.89a.906.906 0 0 1 1.812 0zM12 2C6.477 2 2 6.145 2 11.25c0 4.57 3.67 8.385 8.647 9.107.336.072.793.22.909.506.104.26.068.668.033.93l-.147.882c-.045.26-.207 1.02.894.556 1.1-.463 5.938-3.497 8.1-5.99C21.683 15.294 22 13.323 22 11.25 22 6.145 17.523 2 12 2z"/>
          </svg>
          LINE 分享給家人
        </a>

        {/* 複製 / 原生分享 */}
        <button
          className="inline-flex items-center justify-center gap-2 min-h-[52px] px-7 bg-brand text-white text-[16px] font-semibold rounded-full hover:bg-brandstrong transition-colors"
          onClick={() => {
            const summary = [
              `📋 長照財務試算摘要`,
              `方案：${getCareTypeName(careType)}`,
              ``,
              `💰 每月費用`,
              `  政府補助：${formatMoney(monthlyGovSubsidy)}/月`,
              `  家庭自付：${formatMoney(totalMonthlyBurden)}/月`,
              familyMembers > 1 ? `  每人分攤：${formatMoney(perPersonMonthly)}/月（${familyMembers} 人）` : '',
              ``,
              `📊 5 年總覽`,
              `  政府總補助：${formatMoney(total5YearGov)}`,
              `  家庭總支出：${formatMoney(total5YearPaid)}`,
              elderlyAssets > 0 ? `  長輩積蓄可撐：${monthsFromAssets} 個月` : '',
              ``,
              `🔗 試算工具：${SITE_URL}`,
              `📞 長照專線 1966（免費）`,
            ].filter(Boolean).join('\n');

            window.gtag?.('event', 'report_shared', { method: 'share' in navigator ? 'native' : 'clipboard', care_type: careType });

            if (navigator.share) {
              navigator.share({ title: '長照財務試算', text: summary, url: SITE_URL }).catch(() => {});
            } else {
              navigator.clipboard.writeText(summary).then(() => {
                const btn = document.activeElement as HTMLButtonElement;
                const original = btn?.textContent;
                if (btn) {
                  btn.textContent = '✅ 已複製到剪貼簿！';
                  setTimeout(() => { btn.textContent = original; }, 2000);
                }
              });
            }
          }}
        >
          <Icon name="share" size={17} /> 複製摘要
        </button>

        <button
          className="inline-flex items-center justify-center gap-2 min-h-[52px] px-7 text-ink text-[16px] font-semibold hover:text-brand transition-colors"
          onClick={() => window.location.reload()}
        >
          <Icon name="refresh" size={17} /> 重新評估
        </button>
      </div>
    </div>
  );
}
