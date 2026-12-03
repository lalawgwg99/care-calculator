"use client";

import { useState } from "react";
import { calculateCareBudget, type CMSLevel, type IncomeStatus, type CareType } from "@/lib/careLogic";
import type { AssistiveDeviceGroup, TransportRegion } from "@/lib/policyData";
import Icon, { type IconName } from "./Icon";

interface PathwayComparisonProps {
  cmsLevel: CMSLevel;
  incomeStatus: IncomeStatus;
  transportRegion: TransportRegion;
  assistiveDeviceGroup: AssistiveDeviceGroup;
  onSelectPathway: (type: CareType) => void;
  initialSelectedPathway?: CareType | null;
  /** 住宿式機構：2023/1/1 前已入住的既有住民 */
  isExistingResident: boolean;
  /** 住宿式機構：領有中度以上身心障礙證明 */
  hasModerateDisabilityCert: boolean;
  onExistingResidentChange: (v: boolean) => void;
  onDisabilityCertChange: (v: boolean) => void;
}

// 外籍看護真實月支出（含薪資、安定費、健保、加班、仲介）
const FOREIGN_CAREGIVER_EXTRA = 26896;

export default function PathwayComparison({ cmsLevel, incomeStatus, transportRegion, assistiveDeviceGroup, onSelectPathway, initialSelectedPathway, isExistingResident, hasModerateDisabilityCert, onExistingResidentChange, onDisabilityCertChange }: PathwayComparisonProps) {
  const options = { transportRegion, assistiveDeviceGroup, isExistingResident, hasModerateDisabilityCert };
  const homeCareResult = calculateCareBudget(cmsLevel, incomeStatus, "home-care", options);
  const dayCareResult = calculateCareBudget(cmsLevel, incomeStatus, "day-care", options);
  const institutionResult = calculateCareBudget(cmsLevel, incomeStatus, "institution", options);
  const foreignResult = calculateCareBudget(cmsLevel, incomeStatus, "foreign-caregiver", options);
  // 住宿式機構補助（已含既有住民／身障證明兩類特殊資格）
  const institutionSubsidy = institutionResult.totalSubsidyMonthly;

  const formatMoney = (amount: number) => {
    return new Intl.NumberFormat("zh-TW", {
      style: "currency",
      currency: "TWD",
      minimumFractionDigits: 0,
    }).format(Math.round(amount));
  };

  const pathways = [
    {
      id: "home-care" as CareType,
      title: "居家照顧",
      icon: "home" as IconName,
      subtitle: "政府資源最大化",
      monthlySubsidy: homeCareResult.totalSubsidyMonthly,
      monthlyOutPocket: homeCareResult.outOfPocketMonthly,
      totalMonthly: homeCareResult.totalSubsidyMonthly + homeCareResult.outOfPocketMonthly,
      waitTime: "約 2-4 週開始服務",
      features: [
        "專員到府提供洗澡、餵食等服務",
        "彈性安排服務時段",
        "家屬需承擔部分夜間照顧",
      ],
      cons: { text: "需家屬配合夜間照顧", warning: false },
    },
    {
      id: "day-care" as CareType,
      title: "日間照顧",
      icon: "sun" as IconName,
      subtitle: "白天托顧、晚上回家",
      monthlySubsidy: dayCareResult.totalSubsidyMonthly,
      monthlyOutPocket: dayCareResult.outOfPocketMonthly,
      totalMonthly: dayCareResult.totalSubsidyMonthly + dayCareResult.outOfPocketMonthly,
      waitTime: "約 2-4 週，視床位而定",
      features: [
        "白天到日照中心，享專業團體活動",
        "延緩失能退化效果佳",
        "家屬白天可正常上班",
      ],
      cons: { text: "需每日接送，晚上仍需照顧", warning: false },
    },
    {
      id: "institution" as CareType,
      title: "住宿式機構",
      icon: "hospital" as IconName,
      subtitle: "24H 專業全照顧",
      monthlySubsidy: institutionResult.totalSubsidyMonthly,
      monthlyOutPocket: institutionResult.outOfPocketMonthly,
      totalMonthly: institutionResult.outOfPocketMonthly + institutionResult.totalSubsidyMonthly,
      waitTime: "排隊等候，通常需 1-6 個月",
      features: [
        "24 小時專業護理團隊",
        institutionSubsidy >= 15000
          ? "每月補助 $15,000、全年最高 $180,000（2026/9 新制）"
          : institutionSubsidy > 0
            ? "每月補助 $5,000（既有住民身分）"
            : "未符合補助資格（需 CMS 4+／中度以上身障／既有住民）",
        "適合重度以上失能長輩",
      ],
      cons: institutionSubsidy === 0 ? { text: "目前未達任何補助資格", warning: true } : { text: "月費較高，但家屬零體力負擔", warning: false },
    },
    {
      id: "foreign-caregiver" as CareType,
      title: "外籍看護",
      icon: "users" as IconName,
      subtitle: "一對一專屬陪伴",
      monthlySubsidy: foreignResult.totalSubsidyMonthly,
      // 真實自付 = 長照自付 + 外看薪資等
      monthlyOutPocket: foreignResult.outOfPocketMonthly + FOREIGN_CAREGIVER_EXTRA,
      totalMonthly: foreignResult.outOfPocketMonthly + FOREIGN_CAREGIVER_EXTRA + foreignResult.totalSubsidyMonthly,
      waitTime: "仲介媒合需 2-4 個月",
      features: [
        "24 小時在家一對一照顧",
        "政府補助僅原本的 30%",
        "需等待 2～4 個月媒合期",
      ],
      cons: { text: "語言溝通障礙、需自行管理", warning: false },
    },
  ];

  // 找出自付額最低的方案
  const lowestOutPocket = Math.min(...pathways.map(p => p.monthlyOutPocket));
  const lowestOutPocketId = pathways.find(p => p.monthlyOutPocket === lowestOutPocket)?.id;

  const getMatchScore = (type: CareType) => {
    let score = 55;
    if (type === "institution" && cmsLevel >= 6) score += 30;
    if (type === "day-care" && cmsLevel >= 4 && cmsLevel <= 6) score += 18;
    if (type === "home-care" && cmsLevel <= 3) score += 20;
    if (type === "foreign-caregiver" && cmsLevel >= 4) score += 10;
    if (incomeStatus === "low" && type === lowestOutPocketId) score += 25;
    if (incomeStatus === "mid-low" && type === "day-care") score += 10;
    if (type === "institution" && institutionSubsidy === 0) score -= 25;
    if (type === "foreign-caregiver" && incomeStatus === "low") score -= 10;
    return Math.max(35, Math.min(95, score));
  };

  // 根據 CMS 等級與收入身分給出決策推薦
  const getRecommendation = () => {
    if (incomeStatus === "low") {
      return {
        id: lowestOutPocketId ?? "home-care",
        reason: "低收入戶以自付最低為優先，確保長期可負擔。",
      };
    }
    if (cmsLevel >= 6) {
      return {
        id: "institution" as CareType,
        reason: "失能等級較高，優先考量 24 小時專業照護與安全。",
      };
    }
    if (cmsLevel >= 4) {
      return {
        id: "day-care" as CareType,
        reason: "居家與日照的政府補助、自付額相同，差別在照顧型態：白天需要有人看顧、家屬要上班，先考慮日照；夜間照顧需求高或不便接送，再選居家。",
      };
    }
    return {
      id: "home-care" as CareType,
      reason: "失能程度較輕，居家服務彈性高、成本相對可控。",
    };
  };

  const recommendation = getRecommendation();
  const recommendedId = recommendation.id;
  const recommendedPath = pathways.find((p) => p.id === recommendedId) ?? pathways[0];
  const recommendedScore = getMatchScore(recommendedId);
  const [showAlternativeDetails, setShowAlternativeDetails] = useState(false);
  const otherPathways = pathways.filter((path) => path.id !== recommendedId);

  const renderPathSection = (path: (typeof pathways)[number], isRecommended: boolean) => (
    <section
      key={path.id}
      className={isRecommended ? "bg-blockgreen -mx-4 px-4 py-8" : "py-8 border-t border-hairline"}
      aria-label={`${path.title} 方案`}
    >
      <div className="max-w-3xl mx-auto">
        <div className="flex items-start gap-3 mb-1">
          <span className={isRecommended ? "text-brand" : "text-ink3"}><Icon name={path.icon} size={28} /></span>
          <div className="flex-1 min-w-0">
            <h3 className="text-[22px] font-bold text-ink leading-tight">{path.title}</h3>
            <p className="text-[14px] text-ink2">{path.subtitle} · {path.waitTime}</p>
          </div>
          <div className="text-right shrink-0">
            {isRecommended && <span className="block text-[13px] font-bold text-brand">推薦方案</span>}
            {initialSelectedPathway === path.id && <span className="block text-[13px] font-semibold text-ink2">你目前的狀況</span>}
          </div>
        </div>

        <div className="mt-5">
          <div className="flex items-baseline justify-between gap-4 min-h-[52px] border-b border-hairline">
            <span className="text-[15px] text-ink">
              政府每月補助
              <span className="block text-[12px] text-ink3">{path.id === "institution" ? "住宿式機構補助" : "照顧＋交通＋喘息（攤提）合計"}</span>
            </span>
            <span className="text-[24px] font-bold text-subsidy tabular-nums">{formatMoney(path.monthlySubsidy)}</span>
          </div>
          <div className="flex items-baseline justify-between gap-4 min-h-[56px] border-b border-hairline">
            <span className="text-[15px] text-ink">
              家庭每月自付
              {path.id === "foreign-caregiver" && <span className="block text-[12px] text-ink3">含外看薪資等真實支出</span>}
            </span>
            <span className="text-[28px] font-bold text-outOfPocket tabular-nums">{formatMoney(path.monthlyOutPocket)}</span>
          </div>
        </div>

        <ul className="mt-4 space-y-1.5">
          {path.features.map((feat, idx) => (
            <li key={idx} className="flex items-start text-[14px] text-ink2 leading-snug">
              <span className="mr-2 text-brand shrink-0" aria-hidden="true">✓</span>
              <span>{feat}</span>
            </li>
          ))}
        </ul>
        {path.cons && (
          <p className={`mt-3 text-[13px] leading-snug ${path.cons.warning ? "text-outOfPocket font-medium" : "text-ink3"}`}>
            {path.cons.warning && "注意： "}{path.cons.text}
          </p>
        )}

        <button
          onClick={() => onSelectPathway(path.id)}
          aria-label={`選擇 ${path.title} 方案`}
          className="mt-5 w-full sm:w-auto inline-flex items-center justify-center min-h-[52px] px-7 rounded-full bg-brand text-white text-[16px] font-semibold hover:bg-brandstrong transition-colors"
        >
          選擇此方案 →
        </button>
      </div>
    </section>
  );

  // CMS 1 級：無補助資格
  if (cmsLevel === 1) {
    return (
      <div className="w-full animation-fade-in">
        <section className="bg-blockamber -mx-4 px-4 py-10">
          <div className="max-w-3xl mx-auto">
            <span className="text-brand"><Icon name="sparkles" size={40} /></span>
            <h2 className="text-[26px] sm:text-[30px] font-bold text-ink mt-3 mb-3">
              還不需要用到長照補助
            </h2>
            <p className="text-[16px] text-ink2 leading-relaxed mb-6 max-w-xl">
              CMS 第 1 級屬於「輕度失能」，目前<strong className="text-ink">尚未達到長照補助的門檻</strong>（需 CMS 2 級以上）。現在是延緩退化的好時機。
            </p>
            <h3 className="text-[16px] font-bold text-ink mb-2">建議你現在可以做的事</h3>
            <ul>
              {[
                "帶長輩到社區的「巷弄長照站」參加免費活動，延緩失能",
                "評估居家環境安全（浴室防滑、走廊扶手等）",
                "鼓勵長輩每天走路、做簡單運動，維持肌力",
                "若狀況轉變，隨時可撥打 1966 重新申請評估",
              ].map((tip, i) => (
                <li key={i} className="flex items-start min-h-[44px] py-2 border-b border-hairline text-[15px] text-ink leading-snug">
                  <span className="text-brand mr-2 shrink-0" aria-hidden="true">●</span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
            <a
              href="tel:1966"
              className="mt-6 inline-flex items-center gap-2 min-h-[52px] px-7 rounded-full bg-brand text-white text-[16px] font-semibold hover:bg-brandstrong transition-colors"
            >
              <Icon name="phone" size={18} /> 撥打 1966 諮詢或重新評估
            </a>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="w-full animation-fade-in">
      <p className="text-[13px] tracking-[0.14em] text-brand font-semibold mb-2">03</p>
      <h2 className="text-[28px] font-bold tracking-tight text-ink mb-2">四種方式比較</h2>
      <p className="text-[15px] text-ink2 max-w-2xl mb-10">
        已根據 <strong className="text-ink">CMS {cmsLevel} 級</strong> 與收入身分先給建議，再讓你比較其他方案。
      </p>

      {/* 決策推薦：色塊帶 */}
      <section className="bg-blockgreen -mx-4 px-4 py-8 mb-4">
        <div className="max-w-3xl mx-auto">
          <p className="text-[13px] font-semibold text-brand mb-1">決策推薦</p>
          <div className="flex items-center gap-2 text-[20px] font-bold text-ink">
            <Icon name={recommendedPath.icon} size={24} className="shrink-0" />
            建議優先考量「{recommendedPath.title}」
          </div>
          <p className="text-[14px] text-ink2 mt-2 leading-relaxed">{recommendation.reason}</p>
          <div className="mt-4 max-w-xs">
            <div className="flex items-baseline justify-between text-[12px] text-ink2 mb-1">
              <span>適配指數（依失能等級與收入推估）</span>
              <span className="font-bold text-ink">{recommendedScore}</span>
            </div>
            <div className="h-[3px] bg-hairline overflow-hidden">
              <div className="h-full bg-subsidy" style={{ width: `${recommendedScore}%` }} />
            </div>
          </div>
          <div className="mt-5">
            <div className="flex items-baseline justify-between gap-4 min-h-[48px] border-b border-hairline">
              <span className="text-[15px] text-ink">政府補助</span>
              <span className="text-[20px] font-bold text-subsidy tabular-nums">{formatMoney(recommendedPath.monthlySubsidy)}/月</span>
            </div>
            <div className="flex items-baseline justify-between gap-4 min-h-[48px]">
              <span className="text-[15px] text-ink">家庭自付</span>
              <span className="text-[20px] font-bold text-outOfPocket tabular-nums">{formatMoney(recommendedPath.monthlyOutPocket)}/月</span>
            </div>
          </div>
          <button
            onClick={() => onSelectPathway(recommendedId)}
            className="mt-4 w-full sm:w-auto inline-flex items-center justify-center min-h-[52px] px-7 rounded-full bg-brand text-white text-[16px] font-semibold hover:bg-brandstrong transition-colors"
          >
            採用推薦方案並繼續 →
          </button>
        </div>
      </section>

      {/* 住宿式機構資格補充：兩類特殊資格會影響補助金額 */}
      <section className="max-w-3xl mx-auto py-6">
        <p className="text-[15px] font-semibold text-ink mb-2">
          如果長輩有下面任一情況，請勾選
        </p>
        <p className="text-[13px] text-ink2 mb-2">會影響機構補助金額，勾了會即時重算。</p>
        <label className="flex items-start gap-3 cursor-pointer min-h-[56px] py-3 border-b border-hairline">
          <input
            type="checkbox"
            checked={isExistingResident}
            onChange={(e) => onExistingResidentChange(e.target.checked)}
            className="mt-0.5 w-6 h-6 accent-[#d97722] shrink-0"
          />
          <span className="text-[15px] text-ink">
            長輩在 <strong>2023 年以前就住進機構</strong>，一直住到現在
            <span className="block text-[12px] text-ink2 mt-0.5">符合「既有住民」資格：就算 CMS 未達 4 級，每月也可領 $5,000 補助；沒勾就是 $0</span>
          </span>
        </label>
        <label className="flex items-start gap-3 cursor-pointer min-h-[56px] py-3">
          <input
            type="checkbox"
            checked={hasModerateDisabilityCert}
            onChange={(e) => onDisabilityCertChange(e.target.checked)}
            className="mt-0.5 w-6 h-6 accent-[#d97722] shrink-0"
          />
          <span className="text-[15px] text-ink">
            長輩有<strong>中度以上的身心障礙證明</strong>
            <span className="block text-[12px] text-ink2 mt-0.5">就算 CMS 未達 4 級，也可領每月 $15,000 補助</span>
          </span>
        </label>
      </section>

      {/* 推薦方案詳情 */}
      {renderPathSection(recommendedPath, true)}

      {/* 其他方案快速比較：行列 */}
      <section className="max-w-3xl mx-auto py-8">
        <div className="flex items-center justify-between gap-3 mb-2">
          <h3 className="text-[20px] font-bold text-ink">其他方案快速比較</h3>
          <button
            onClick={() => setShowAlternativeDetails((prev) => !prev)}
            className="inline-flex items-center min-h-[44px] text-[14px] font-semibold text-brand hover:underline underline-offset-4"
          >
            {showAlternativeDetails ? "收合詳細比較" : "展開詳細比較"}
          </button>
        </div>
        <div>
          {otherPathways.map((path) => {
            const monthlyDiff = path.monthlyOutPocket - recommendedPath.monthlyOutPocket;
            return (
              <button
                key={path.id}
                onClick={() => onSelectPathway(path.id)}
                className="w-full flex items-center gap-3 min-h-[64px] py-3 border-b border-hairline text-left"
              >
                <span className="text-ink3 shrink-0"><Icon name={path.icon} size={22} /></span>
                <span className="flex-1 min-w-0">
                  <span className="block text-[16px] font-semibold text-ink">{path.title}</span>
                  <span className={`block text-[12px] ${monthlyDiff === 0 ? "text-ink2" : monthlyDiff > 0 ? "text-outOfPocket" : "text-subsidy"}`}>
                    {monthlyDiff === 0
                      ? "與推薦方案同價"
                      : monthlyDiff > 0
                        ? `比推薦多 ${formatMoney(Math.abs(monthlyDiff))}/月`
                        : `比推薦少 ${formatMoney(Math.abs(monthlyDiff))}/月`}
                  </span>
                </span>
                <span className="text-[19px] font-bold text-ink tabular-nums shrink-0">{formatMoney(path.monthlyOutPocket)}/月</span>
                <span className="text-ink3 text-[20px] shrink-0" aria-hidden="true">›</span>
              </button>
            );
          })}
        </div>
        {showAlternativeDetails && (
          <div className="mt-2">
            {otherPathways.map((path) => renderPathSection(path, false))}
          </div>
        )}
      </section>

      {/* 5 年總費用速覽：帳本行 */}
      <section className="max-w-3xl mx-auto py-8 border-t border-hairline">
        <h3 className="text-[20px] font-bold text-ink mb-3">5 年（60 個月）自付總費用速覽</h3>
        <div>
          {pathways.map((path) => {
            const total5Year = path.monthlyOutPocket * 60;
            const isRecommended = path.id === recommendedId;
            const isLowestOutPocket = path.monthlyOutPocket === lowestOutPocket;
            return (
              <div key={path.id} className="flex items-baseline justify-between gap-4 min-h-[52px] border-b border-hairline">
                <span className="text-[15px] text-ink flex items-center gap-2">
                  <Icon name={path.icon} size={18} className="text-ink3 shrink-0" />
                  {path.title}
                  {isRecommended && <span className="text-[12px] font-bold text-brand">推薦</span>}
                  {isLowestOutPocket && <span className="text-[12px] font-bold text-subsidy">最省</span>}
                </span>
                <span className={`text-[20px] font-bold tabular-nums ${isRecommended ? "text-brand" : "text-ink"}`}>
                  {formatMoney(total5Year)}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* 提示 */}
      <p className="max-w-3xl mx-auto text-[13px] text-ink3 leading-relaxed pb-4">
        * 外籍看護每月自付 = 薪資、就業安定費、健保費等 ${FOREIGN_CAREGIVER_EXTRA.toLocaleString()} ＋ 長照服務自付（依 CMS 等級與收入身分計算）
        {institutionSubsidy === 0 && "　* 住宿式機構補助：CMS 4+／中度以上身障每月 $15,000；2023 年前入住的既有住民每月 $5,000"}
      </p>
    </div>
  );
}
