"use client";

import { useMemo, useState, useEffect } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import Icon, { type IconName } from "../components/Icon";
import { type CMSLevel, type IncomeStatus, type CareType, calculateCareBudget } from "@/lib/careLogic";
import { CONDITION_OPTIONS, type ConditionId } from "@/lib/conditionProfiles";
import {
  ASSISTIVE_DEVICE_GROUPS,
  POLICY_SOURCES,
  POLICY_VERSION,
  TRANSPORT_REGIONS,
  type AssistiveDeviceGroup,
  type TransportRegion,
} from "@/lib/policyData";

declare global {
  interface Window { gtag?: (...args: unknown[]) => void; }
}

const STORAGE_KEY = "care-calc-last-v1";
const WIZARD_KEY = "care-calc-wizard-v1";
const INCOME_LABELS: Record<IncomeStatus, string> = {
  general: "第三類（一般戶）",
  "mid-low": "第二類（中低老人津貼／身障生活補助）",
  low: "第一類（列冊低收、中低收）",
};
const StepLoader = () => (
  <div className="flex justify-center items-center py-24" role="status" aria-label="載入中">
    <div className="w-8 h-8 border-4 border-hairline border-t-brand rounded-full animate-spin" />
  </div>
);

const CMSEstimator = dynamic(() => import("@/components/CMSEstimator"), { loading: StepLoader });
const PathwayComparison = dynamic(() => import("@/components/PathwayComparison"), { loading: StepLoader });
const ServiceCart = dynamic(() => import("@/components/ServiceCart"), { loading: StepLoader });
const FinancialReport = dynamic(() => import("@/components/FinancialReport"), { loading: StepLoader });
const ApplicationGuide = dynamic(() => import("@/components/ApplicationGuide"), { loading: StepLoader });
import FourPackagesChart, { InstitutionBar } from "@/components/FourPackagesChart";
import FAQ from "@/components/FAQ";
import QuickWizard, { type WizardProgress } from "@/components/QuickWizard";
import CaregiverTips from "@/components/CaregiverTips";
import HeroAmbientVideo from "@/components/HeroAmbientVideo";
import { HOT_TOPICS } from "@/constants/hotTopics";
import EmergencyAccordion from "@/components/EmergencyAccordion";

type WizardStep = 'landing' | 'pathway' | 'cart' | 'report';
const FLOW_STEPS: Array<{ id: WizardStep; title: string }> = [
  { id: "landing", title: "基本設定" },
  { id: "pathway", title: "方案比較" },
  { id: "cart", title: "服務配置" },
  { id: "report", title: "財務報表" },
];

const formatMoney = (amount: number) =>
  new Intl.NumberFormat("zh-TW", { style: "currency", currency: "TWD", maximumFractionDigits: 0 }).format(Math.round(amount));

export default function Home() {
  const [currentStep, setCurrentStep] = useState<WizardStep>('landing');
  const [cmsLevel, setCmsLevel] = useState<CMSLevel | null>(null);
  const [incomeStatus, setIncomeStatus] = useState<IncomeStatus | null>(null);
  const [transportRegion, setTransportRegion] = useState<TransportRegion>("region1");
  const [assistiveDeviceGroup, setAssistiveDeviceGroup] = useState<AssistiveDeviceGroup>("group1");
  const [selectedPathway, setSelectedPathway] = useState<CareType | null>(null);
  const [cartOutOfPocket, setCartOutOfPocket] = useState<number | null>(null);
  const [selectedConditions, setSelectedConditions] = useState<ConditionId[]>([]);
  // 住宿式機構補助的兩類特殊資格（2026-10-19 週稽核補上：既有住民／中度以上身障證明）
  const [isExistingResident, setIsExistingResident] = useState(false);
  const [hasModerateDisabilityCert, setHasModerateDisabilityCert] = useState(false);
  const [showEstimatorModal, setShowEstimatorModal] = useState(false);
  const [wizardProgress] = useState<WizardProgress | null>(() => {
    if (typeof window === "undefined") return null;
    try {
      const raw = localStorage.getItem(WIZARD_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.step === "number" && parsed.step >= 0 && parsed.step <= 2) return parsed as WizardProgress;
      return null;
    } catch { return null; }
  });
  const [estimatorFromWizard, setEstimatorFromWizard] = useState(false);
  const [wizardCmsSignal, setWizardCmsSignal] = useState<CMSLevel | null>(null);
  const [showResumeBanner, setShowResumeBanner] = useState(false);
  const [showStickyCta, setShowStickyCta] = useState(false);
  const [isCalculatorInView, setIsCalculatorInView] = useState(false);

  // 讀取上次試算；網址帶 ?cms=&income= 時以網址為準（文章頁 CTA 預填）
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      // 文章頁「不知道等級？自我評估」CTA 帶 ?estimate=1：直接開自我評估，
      // 不讓訪客在首頁自己找入口；完成後等級自動帶進試算。
      if (params.get("estimate") === "1") {
        setEstimatorFromWizard(true);
        setShowEstimatorModal(true);
      }
      const cmsParam = Number(params.get("cms"));
      const incomeParam = params.get("income");
      const hasCms = Number.isInteger(cmsParam) && cmsParam >= 1 && cmsParam <= 8;
      const hasIncome = incomeParam === "general" || incomeParam === "mid-low" || incomeParam === "low";
      if (hasCms || hasIncome) {
        if (hasCms) setCmsLevel(cmsParam as CMSLevel);
        if (hasIncome) setIncomeStatus(incomeParam as IncomeStatus);
        return;
      }
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const { cmsLevel: c, incomeStatus: i, transportRegion: t, assistiveDeviceGroup: a } = JSON.parse(saved);
        if (c && i) {
          setCmsLevel(c as CMSLevel);
          setIncomeStatus(i as IncomeStatus);
          if (t && t in TRANSPORT_REGIONS) setTransportRegion(t as TransportRegion);
          if (a && a in ASSISTIVE_DEVICE_GROUPS) setAssistiveDeviceGroup(a as AssistiveDeviceGroup);
          setShowResumeBanner(true);
        }
      }
    } catch {}
  }, []);

  // 儲存試算選擇
  useEffect(() => {
    if (cmsLevel && incomeStatus) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ cmsLevel, incomeStatus, transportRegion, assistiveDeviceGroup }));
      } catch {}
    }
  }, [cmsLevel, incomeStatus, transportRegion, assistiveDeviceGroup]);

  useEffect(() => {
    if (currentStep !== "landing") {
      setShowStickyCta(false);
      return;
    }
    const handleScroll = () => {
      setShowStickyCta(window.scrollY > 420);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [currentStep]);

  useEffect(() => {
    if (currentStep !== "landing") {
      setIsCalculatorInView(false);
      return;
    }
    const target = document.getElementById("calculator");
    if (!target) return;
    const observer = new IntersectionObserver(
      ([entry]) => setIsCalculatorInView(entry.isIntersecting),
      { threshold: 0.2, rootMargin: "-10% 0px -30% 0px" }
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [currentStep]);

  const baseCopayRate = useMemo(() => {
    if (incomeStatus === "general") return 0.16;
    if (incomeStatus === "mid-low") return 0.05;
    return 0;
  }, [incomeStatus]);

  const handleStartAnalysis = () => {
    if (cmsLevel && incomeStatus) {
      setCurrentStep('pathway');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      window.gtag?.('event', 'calculation_start', { cms_level: cmsLevel, income_status: incomeStatus });
    }
  };

  const handleQuickComplete = (careType: CareType, cms: CMSLevel, income: IncomeStatus) => {
    try { localStorage.removeItem(WIZARD_KEY); } catch {}
    setSelectedPathway(careType);
    setCmsLevel(cms);
    setIncomeStatus(income);
    setCurrentStep('pathway');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    window.gtag?.('event', 'quick_wizard_start', { care_type: careType, cms_level: cms, income_status: income });
  };

  const handleReset = () => {
    localStorage.removeItem(STORAGE_KEY);
    try { localStorage.removeItem(WIZARD_KEY); } catch {}
    setCmsLevel(null);
    setIncomeStatus(null);
    setTransportRegion("region1");
    setAssistiveDeviceGroup("group1");
    setIsExistingResident(false);
    setHasModerateDisabilityCert(false);
    setSelectedPathway(null);
    setSelectedConditions([]);
    setShowResumeBanner(false);
    setCurrentStep('landing');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResume = () => {
    setShowResumeBanner(false);
    handleStartAnalysis();
    window.gtag?.('event', 'calculation_resume', { cms_level: cmsLevel, income_status: incomeStatus });
  };

  const scrollToCalculator = () => {
    const el = document.getElementById("calculator");
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
    window.gtag?.("event", "landing_cta_click");
  };

  const currentResult = useMemo(() => (
    (cmsLevel && incomeStatus && selectedPathway)
      ? calculateCareBudget(cmsLevel, incomeStatus, selectedPathway, { transportRegion, assistiveDeviceGroup, isExistingResident, hasModerateDisabilityCert })
      : null
  ), [cmsLevel, incomeStatus, selectedPathway, transportRegion, assistiveDeviceGroup, isExistingResident, hasModerateDisabilityCert]);
  const currentStepIndex = FLOW_STEPS.findIndex((step) => step.id === currentStep);
  const progressPct = ((currentStepIndex + 1) / FLOW_STEPS.length) * 100;

  const pathwayLabel: Record<CareType, string> = {
    "home-care": "居家照顧",
    "day-care": "日間照顧",
    institution: "住宿機構",
    "foreign-caregiver": "外籍看護",
  };

  // 進度列（非首頁步驟）：文字＋細進度線，不用卡片
  const renderProgressHeader = () => (
    <section className="max-w-5xl lg:max-w-6xl mx-auto px-4 pt-6">
      <div className="flex items-baseline justify-between gap-3 mb-2">
        <p className="text-[13px] text-ink2" aria-live="polite">
          第 {currentStepIndex + 1} 步，共 {FLOW_STEPS.length} 步 · {FLOW_STEPS[currentStepIndex].title}
        </p>
        <p className="text-[13px] text-ink3">
          CMS {cmsLevel ?? "-"} 級 · {incomeStatus ? INCOME_LABELS[incomeStatus] : "未選收入"}
          {selectedPathway ? ` · ${pathwayLabel[selectedPathway]}` : ""}
        </p>
      </div>
      <div className="h-[3px] bg-hairline overflow-hidden" role="progressbar" aria-valuenow={currentStepIndex + 1} aria-valuemin={1} aria-valuemax={FLOW_STEPS.length}>
        <div className="h-full bg-brand transition-all duration-500" style={{ width: `${progressPct}%` }} />
      </div>
      <div className="flex flex-wrap gap-x-5 gap-y-1 mt-3">
        {FLOW_STEPS.map((step, idx) => (
          <span
            key={step.id}
            className={`text-[13px] ${idx === currentStepIndex ? "text-brand font-semibold" : idx < currentStepIndex ? "text-ink" : "text-ink3"}`}
          >
            {idx + 1}. {step.title}
          </span>
        ))}
      </div>
    </section>
  );

  // ========== STEP 1: LANDING PAGE ========== //
  const renderLandingPage = () => (
    <div className="w-full">
      {/* ====== HERO：左對齊宣言式，無框；桌機右側氛圍短片，手機在試算入口下方 ====== */}
      <section className="max-w-3xl lg:max-w-6xl mx-auto px-4 pt-10 sm:pt-14 pb-10 lg:grid lg:grid-cols-12 lg:gap-12 lg:items-center">
        <div className="lg:col-span-7">
        <p className="text-[12px] tracking-[0.14em] text-ink2 mb-4">
          台灣長照 3.0 · 資料核對至 {POLICY_VERSION}
        </p>
        <h1 className="text-[36px] sm:text-[48px] font-bold tracking-tight text-ink leading-[1.15] mb-4 animation-fade-in">
          發薪那天、看護休假、<br />家人分錢，先算清楚就不吵
        </h1>
        <p className="text-[17px] sm:text-[19px] text-ink2 leading-relaxed max-w-xl mb-7 animation-fade-in">
          照顧長輩最容易吵的，就是錢沒先算清楚。回答 3 個問題，30 秒算給你看：
          政府每月補助多少、你家要自己貼多少，在家顧、白天去日照、住機構、請外看，
          四種方式一次比清楚。
        </p>
        <button
          onClick={scrollToCalculator}
          className="w-full sm:w-auto inline-flex items-center justify-center min-h-[56px] px-10 rounded-full bg-brand text-white text-[17px] font-semibold hover:bg-brandstrong transition-colors"
        >
          30 秒開始試算 →
        </button>
        <div className="mt-2">
          <Link
            href="/tools"
            className="inline-flex items-center min-h-[44px] text-[15px] font-medium text-brand hover:underline underline-offset-4"
          >
            先看看有哪些工具
          </Link>
        </div>
        </div>
        <div className="mt-8 lg:mt-0 lg:col-span-5">
          <HeroAmbientVideo />
        </div>
      </section>

      {/* ====== 雇主每月要用：雙工具大入口（首屏主角） ====== */}
      <section aria-label="雇主每月要用" className="max-w-3xl lg:max-w-6xl mx-auto px-4 pb-2">
        <h2 className="text-[24px] font-bold tracking-tight text-ink mb-1">雇主每月要用</h2>
        <div className="grid sm:grid-cols-2 gap-x-10">
          <Link href="/tools/caregiver-payslip" className="block border-t-2 border-ink py-5 group">
            <span className="block text-[22px] font-bold text-ink group-hover:text-brand transition-colors">雙語薪資單 PDF →</span>
            <span className="block mt-1 text-[15px] leading-relaxed text-ink2">選國籍自動出印尼、越南、菲律賓、泰文對照，實領自動算，30 秒下載簽收。免費、免註冊。</span>
          </Link>
          <Link href="/tools/family-split" className="block border-t-2 border-ink py-5 group">
            <span className="block text-[22px] font-bold text-ink group-hover:text-brand transition-colors">照顧費家人分攤 →</span>
            <span className="block mt-1 text-[15px] leading-relaxed text-ink2">兄弟姊妹比例先講好，結算表傳家族群組，誰給誰多少一清二楚。免費、免註冊。</span>
          </Link>
        </div>
      </section>

      {/* ====== 本週大事熱點條：細列無框，內容改 constants/hotTopics.ts ====== */}
      <section aria-label="本週大事" className="max-w-3xl lg:max-w-6xl mx-auto px-4">
        <div className="border-t border-hairline py-1 flex flex-col sm:flex-row sm:flex-wrap sm:gap-x-8">
          {HOT_TOPICS.map((topic) => (
            <Link
              key={topic.href}
              href={topic.href}
              className="inline-flex items-center gap-2 min-h-[44px] text-[15px] font-medium text-ink hover:text-brand transition-colors"
            >
              <span className="text-[13px] text-ink2 tabular-nums">{topic.date}</span>
              <span>{topic.title} →</span>
            </Link>
          ))}
        </div>
      </section>

      {/* ====== 痛點原話＋三步驟（學 CareCash 入口） ====== */}
      <section aria-label="雇主常見煩惱" className="max-w-3xl lg:max-w-6xl mx-auto px-4 pt-8">
        <h2 className="text-[24px] font-bold tracking-tight text-ink mb-3">這些話，你是不是也講過</h2>
        <div className="grid sm:grid-cols-3 gap-x-8">
          {[
            { quote: "「發薪那天最怕算錯，少給怕被申訴，多給又心疼。」", href: "/tools/caregiver-payslip", cta: "雙語薪資單，30 秒出 PDF" },
            { quote: "「菜錢給了多少、還剩多少，兄弟姊妹各說各話。」", href: "/tools/family-split", cta: "分攤結算表，傳家族群組" },
            { quote: "「看護星期日到底休了沒？沒記下來，月底吵不清。」", href: "/tools/caregiver-payslip/rest-record", cta: "休假紀錄表，雙方簽名" },
          ].map((item) => (
            <div key={item.href} className="border-t border-hairline py-4">
              <p className="text-[16px] leading-relaxed text-ink">{item.quote}</p>
              <Link href={item.href} className="inline-flex items-center min-h-[44px] text-[15px] font-semibold text-brand hover:underline underline-offset-4">
                {item.cta} →
              </Link>
            </div>
          ))}
        </div>
        <p className="text-[15px] text-ink2 leading-relaxed">
          三步驟開始：填月薪和天數 → 金額自動算好 → 下載雙語 PDF 簽收。
          <span className="font-semibold text-ink">免費・免註冊・30 秒出 PDF</span>，資料只存在你的手機。
        </p>
      </section>

      {/* ====== RESUME BANNER：色塊帶，無邊框 ====== */}
      {showResumeBanner && cmsLevel && incomeStatus && (
        <section className="bg-blockwarm">
          <div className="max-w-3xl lg:max-w-6xl mx-auto px-4 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <p className="text-[15px] text-ink">
              <span className="font-semibold">繼續上次試算</span>
              <span className="text-ink2 ml-2">CMS {cmsLevel} 級 · {INCOME_LABELS[incomeStatus]}</span>
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={handleResume}
                className="inline-flex items-center min-h-[44px] px-5 rounded-full bg-brand text-white text-[14px] font-semibold hover:bg-brandstrong transition-colors"
              >
                一鍵繼續
              </button>
              <button
                onClick={handleReset}
                className="inline-flex items-center min-h-[44px] px-3 text-[14px] font-medium text-ink2 hover:text-ink transition-colors"
              >
                重新開始
              </button>
            </div>
          </div>
        </section>
      )}

      {/* ====== 01 設定條件 ====== */}
      <section className="max-w-3xl lg:max-w-6xl mx-auto px-4 pt-10 pb-10" id="calculator">
        <p className="text-[13px] tracking-[0.14em] text-brand font-semibold mb-2">01</p>
        <h2 className="text-[28px] sm:text-[32px] font-bold tracking-tight text-ink mb-2">先回答 3 個問題</h2>
        <p className="text-[15px] text-ink2 mb-6">答完直接看結果，不用先懂任何術語。等級和額度，我們幫你換算好。</p>

        <QuickWizard
          onComplete={handleQuickComplete}
          onOpenEstimator={() => { setEstimatorFromWizard(true); setShowEstimatorModal(true); }}
          estimatorResult={wizardCmsSignal}
          onEstimatorConsumed={() => setWizardCmsSignal(null)}
          initialProgress={wizardProgress}
          onProgress={(prog) => { try { localStorage.setItem(WIZARD_KEY, JSON.stringify(prog)); } catch {} }}
        />

        {/* 進階設定：交通分區、輔具、疾病勾選 */}
        <details className="mt-8 border-t border-hairline group">
          <summary className="cursor-pointer list-none flex items-center justify-between min-h-[56px] text-[15px] font-semibold text-ink hover:text-brand transition-colors">
            <span>進階設定：交通分區、輔具額度、疾病勾選（可不填）</span>
            <span className="text-ink3 group-open:rotate-180 transition-transform shrink-0 ml-3">▾</span>
          </summary>
          <div className="pt-4 pb-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8">
              <label className="block">
                <span className="block text-[15px] font-semibold text-ink mb-2">交通接送分區</span>
                <select
                  value={transportRegion}
                  onChange={(event) => setTransportRegion(event.target.value as TransportRegion)}
                  className="w-full min-h-[52px] rounded-[12px] border border-fieldborder bg-field px-4 text-[15px] text-ink focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
                >
                  {Object.entries(TRANSPORT_REGIONS).map(([value, region]) => (
                    <option key={value} value={value}>{region.label}・每月 {region.monthlyQuota.toLocaleString()} 元</option>
                  ))}
                </select>
                <span className="block text-[13px] text-ink2 mt-2">你住哪個鄉鎮，就歸哪一區。最後由照管中心（負責評估和核定補助的單位）確認。</span>
              </label>
              <label className="block">
                <span className="block text-[15px] font-semibold text-ink mb-2">輔具額度組別</span>
                <select
                  value={assistiveDeviceGroup}
                  onChange={(event) => setAssistiveDeviceGroup(event.target.value as AssistiveDeviceGroup)}
                  className="w-full min-h-[52px] rounded-[12px] border border-fieldborder bg-field px-4 text-[15px] text-ink focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
                >
                  {Object.entries(ASSISTIVE_DEVICE_GROUPS).map(([value, group]) => (
                    <option key={value} value={value}>{group.short}・3 年 {group.threeYearQuota.toLocaleString()} 元</option>
                  ))}
                </select>
                <span className="block text-[13px] text-ink2 mt-2">輔具就是輪椅、助行器、浴室扶手這類。第二組 2026/7/1 才上路：居家無障礙改善最多 2 萬，要有甲類輔具評估人員的報告。兩組只能選一組，已經在用第一組的要滿 3 年才能換。能不能用，以核定為準。</span>
              </label>
            </div>

            {/* Condition Selection (Optional) */}
            <div>
              <p className="text-[16px] font-semibold text-ink mb-1">
                長輩的主要健康狀況 <span className="text-[14px] font-normal text-ink2">(可複選，選填)</span>
              </p>
              <p className="text-[13px] text-ink2 mb-3">
                選了會給你對應的照顧建議和注意事項。
              </p>
              <div role="group" aria-label="長輩的主要健康狀況">
                {CONDITION_OPTIONS.map((condition) => {
                  const isSelected = selectedConditions.includes(condition.id);
                  return (
                    <button
                      key={condition.id}
                      onClick={() => {
                        setSelectedConditions((prev) =>
                          isSelected
                            ? prev.filter((c) => c !== condition.id)
                            : [...prev, condition.id]
                        );
                      }}
                      aria-pressed={isSelected}
                      className="w-full flex items-center gap-3 min-h-[52px] border-b border-hairline text-left"
                    >
                      <span className={isSelected ? "text-brand" : "text-ink3"}>
                        <Icon name={condition.icon} size={22} />
                      </span>
                      <span className={`flex-1 text-[15px] ${isSelected ? "font-semibold text-brand" : "text-ink"}`}>
                        {condition.name}
                      </span>
                      <span className={`w-[18px] shrink-0 flex justify-center ${isSelected ? "text-brand" : "text-ink3"}`} aria-hidden="true">
                        {isSelected ? <Icon name="check" size={18} /> : null}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </details>
      </section>

      {/* ====== APPLICATION GUIDE ====== */}
      <ApplicationGuide />

      {/* ====== EMERGENCY ACCORDION ====== */}
      <EmergencyAccordion />

      {/* ====== FAQ ====== */}
      <FAQ />

      {/* ====== CAREGIVER TIPS ====== */}
      <CaregiverTips />

      {/* ====== 常用工具：行列 ====== */}
      <section className="max-w-3xl lg:max-w-6xl mx-auto px-4 py-10">
        <h2 className="text-[24px] font-bold tracking-tight text-ink mb-4">常用工具</h2>
        <div>
          {([
            { href: "/insurance", icon: "shield", label: "保險補充計算", desc: "長照保險補不補得起缺口" },
            { href: "https://taicalc.com/care/foreign-caregiver", icon: "users", label: "外籍看護費用與資格", desc: "先測資格，再算每月要付多少" },
            { href: "/tools/caregiver-payslip", icon: "receipt", label: "外籍看護薪資單產生器", desc: "每月發薪填天數，雙語明細印出來簽收" },
            { href: "/tools/family-split", icon: "users", label: "照顧費家人分攤", desc: "過年聚齊先講好比例，結算表傳家族群組" },
            { href: "https://taicalc.com/care/institution-subsidy", icon: "coins", label: "住宿機構補助試算", desc: "選資格、月費和月數，算每年補助" },
            { href: "/tools/institution-fees", icon: "coins", label: "機構月費行情", desc: "縣市收費標準對照、問價清單先抓預算" },
            { href: "https://taicalc.com/care/home-vs-institution", icon: "scale", label: "在宅 vs 機構總成本比較", desc: "兩邊每月實付並排比" },
          ] as { href: string; icon: IconName; label: string; desc: string }[]).map((tool) => (
            <Link
              key={tool.href}
              href={tool.href}
              className="flex items-center gap-4 min-h-[64px] border-b border-hairline group"
            >
              <span className="text-brand shrink-0"><Icon name={tool.icon} size={24} /></span>
              <span className="flex-1 min-w-0">
                <span className="block text-[16px] font-semibold text-ink group-hover:text-brand transition-colors">{tool.label}</span>
                <span className="block text-[13px] text-ink2">{tool.desc}</span>
              </span>
              <span className="text-ink3 text-[20px] shrink-0" aria-hidden="true">›</span>
            </Link>
          ))}
          <Link
            href="/tools"
            className="flex items-center min-h-[56px] text-[15px] font-medium text-brand hover:underline underline-offset-4"
          >
            查看全部工具 →
          </Link>
        </div>
      </section>

      {/* ====== 照顧日記：整段色塊 ====== */}
      <section className="bg-blockwarm">
        <div className="max-w-3xl lg:max-w-6xl mx-auto px-4 py-10">
          <h2 className="text-[26px] sm:text-[30px] font-bold tracking-tight text-ink mb-3">
            照顧日記：每天記一分鐘
          </h2>
          <p className="text-[16px] text-ink2 leading-relaxed max-w-xl mb-6">
            每天花 1 分鐘記下長輩的食慾、精神和狀況。記一週，變化就看得出來，回診時也能講給醫生聽。
          </p>
          <Link
            href="/diary"
            className="inline-flex items-center min-h-[52px] px-7 rounded-full bg-brand text-white text-[16px] font-semibold hover:bg-brandstrong transition-colors"
          >
            開始寫照顧日記 →
          </Link>
        </div>
      </section>

      {/* ====== TRUST / FOOTER ====== */}
      <section className="max-w-3xl lg:max-w-6xl mx-auto px-4 py-8">
        <p className="text-[14px] text-ink2 leading-relaxed">
          這裡的金額最後核對到 <strong className="text-ink">{POLICY_VERSION}</strong>。
          實際能領多少，要等照管中心評估核定。
          想看官方額度表，<a href={POLICY_SOURCES.longTermCare} target="_blank" rel="noopener noreferrer" className="inline-block py-[13px] -my-[13px] font-semibold text-brand hover:underline underline-offset-2">點這裡</a>；
          想直接問人，打 <a href="tel:1966" className="inline-block py-[13px] -my-[13px] font-bold text-brand hover:underline underline-offset-2">1966</a>，前 5 分鐘免費。
        </p>
      </section>

      {/* CMS Estimator Modal */}
      {showEstimatorModal && (
        <CMSEstimator
          onComplete={(level) => {
            setCmsLevel(level);
            setShowEstimatorModal(false);
            if (estimatorFromWizard) {
              setWizardCmsSignal(level);
              setEstimatorFromWizard(false);
            }
          }}
          onCancel={() => { setShowEstimatorModal(false); setEstimatorFromWizard(false); }}
        />
      )}
    </div>
  );

  // ========== STEP 2: PATHWAY COMPARISON ========== //
  const renderPathwayStep = () => {
    const bandPathway = selectedPathway ?? "home-care";
    const bandResult = (cmsLevel && incomeStatus)
      ? calculateCareBudget(cmsLevel, incomeStatus, bandPathway, { transportRegion, assistiveDeviceGroup, isExistingResident, hasModerateDisabilityCert })
      : null;
    return (
    <div className="w-full max-w-5xl lg:max-w-6xl mx-auto px-4">
      <button
        onClick={() => { setCurrentStep('landing'); window.scrollTo(0, 0); }}
        className="inline-flex items-center min-h-[44px] text-[15px] text-ink2 hover:text-ink transition-colors"
      >
        ← 回到首頁
      </button>

      {/* CMS 等級切換：大數字選列 */}
      <div className="mt-2 mb-8">
        <p className="text-[14px] text-ink2 mb-3">
          現在用 <strong className="text-ink">CMS {cmsLevel} 級</strong>試算。CMS 是失能等級，數字越大，需要人幫忙越多。已經知道核定等級？直接點數字改：
        </p>
        <div className="flex items-center justify-between" role="group" aria-label="CMS 等級">
          {([1, 2, 3, 4, 5, 6, 7, 8] as CMSLevel[]).map((l) => (
            <button
              key={l}
              onClick={() => setCmsLevel(l)}
              aria-pressed={cmsLevel === l}
              aria-label={`CMS 第 ${l} 級`}
              className={`min-w-[44px] min-h-[52px] px-1 text-[26px] tabular-nums transition-colors ${
                cmsLevel === l ? "text-brand font-bold" : "text-ink3 hover:text-ink"
              }`}
            >
              {l}
            </button>
          ))}
        </div>
      </div>

      {/* ====== 02 試算結果：整段色塊＋焦點數字 ====== */}
      {bandResult && cmsLevel && incomeStatus && (
        <section className="bg-blockcool -mx-4 px-4 py-9 mb-10">
          <div className="max-w-3xl mx-auto">
            <p className="text-[13px] tracking-[0.14em] text-brand font-semibold mb-2">02</p>
            <h2 className="text-[28px] font-bold tracking-tight text-ink mb-1">試算結果</h2>
            <p className="text-[14px] text-ink2 mb-5">
              CMS 第 {cmsLevel} 級 · {INCOME_LABELS[incomeStatus]} · {pathwayLabel[bandPathway]}
              {!selectedPathway && "（先用居家照顧算，下面可換方式比）"}
            </p>
            <p className="text-[15px] text-ink2 leading-relaxed mb-4">
              先講一個詞：CMS 是失能等級，數字越大，代表需要人幫忙的地方越多，補助也越多。
              {bandPathway !== "institution"
                ? "政府的補助分四包，每包用途不一樣。下面一包一條，橘色是政府出的，紅色是你自己要出的那份。"
                : "住機構不走四包錢，是每月固定補助一筆。下面這條就是月費怎麼分。"}
            </p>
            <p className="text-[14px] text-ink2">政府每月補助</p>
            <p className="text-[48px] leading-[1.1] font-bold text-brand tabular-nums mb-2">
              {formatMoney(bandResult.totalSubsidyMonthly)}
              <span className="text-[18px] font-medium text-ink2 ml-2">/月</span>
            </p>
            <p className="text-[16px] text-ink mb-4">
              你家每月自己出{" "}
              <span className="text-[24px] font-bold text-outOfPocket tabular-nums">{formatMoney(bandResult.outOfPocketMonthly)}</span>
              {bandPathway !== "institution" && (
                <span className="text-[14px] text-ink2">（這就是常說的「部分負擔」，不用想太複雜，就是自己要出的那份）</span>
              )}
            </p>
            <p className="text-[16px] font-medium text-ink leading-relaxed mb-1" data-testid="result-judgment">
              每月自己出約 {formatMoney(bandResult.outOfPocketMonthly)}，其餘 {formatMoney(bandResult.totalSubsidyMonthly)} 政府出。
            </p>
            <p className="text-[13px] text-ink2 leading-relaxed mb-5" data-testid="result-assumption">
              以 CMS {cmsLevel} 級、{INCOME_LABELS[incomeStatus]}、{pathwayLabel[bandPathway]}試算
              {bandPathway === "institution"
                ? "，住機構是每月固定補助一筆。"
                : "，含照顧＋交通＋喘息＋輔具四包，喘息和輔具已攤到每月。"}
            </p>
            {bandPathway === "institution" ? (
              <InstitutionBar subsidy={bandResult.totalSubsidyMonthly} copay={bandResult.outOfPocketMonthly} />
            ) : (
              <FourPackagesChart result={bandResult} isForeignCaregiver={bandPathway === "foreign-caregiver"} />
            )}
            <p className="text-[14px] text-ink2 leading-relaxed mt-4">
              這裡算的是「額度全部用滿」的情況，所以你出的錢是上限，實際用多少付多少，不會比這個多。
              喘息是年額度，上面每月補助已經把它攤到每個月了。
              最後能用多少，要等照管中心（負責評估和核定補助的單位）評估完才算數。
            </p>
          </div>
        </section>
      )}

      <PathwayComparison
        cmsLevel={cmsLevel!}
        incomeStatus={incomeStatus!}
        transportRegion={transportRegion}
        assistiveDeviceGroup={assistiveDeviceGroup}
        isExistingResident={isExistingResident}
        hasModerateDisabilityCert={hasModerateDisabilityCert}
        onExistingResidentChange={setIsExistingResident}
        onDisabilityCertChange={setHasModerateDisabilityCert}
        initialSelectedPathway={selectedPathway}
        onSelectPathway={(path) => {
          setSelectedPathway(path);
          window.gtag?.('event', 'pathway_selected', { care_type: path });
          if (path === 'institution') {
            setCurrentStep('report');
          } else {
            setCurrentStep('cart');
          }
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    </div>
    );
  };

  // ========== STEP 3: SERVICE CART ========== //
  const renderCartStep = () => {
    if (!currentResult) return null;
    return (
      <div className="w-full max-w-3xl lg:max-w-6xl mx-auto px-4">
        <button
          onClick={() => setCurrentStep('pathway')}
          className="inline-flex items-center min-h-[44px] text-[15px] text-ink2 hover:text-ink transition-colors"
        >
          ← 回到方案比較
        </button>
        <p className="text-[13px] tracking-[0.14em] text-brand font-semibold mt-4 mb-2">04</p>
        <h2 className="text-[28px] font-bold tracking-tight text-ink mb-6">選服務，算每月自付</h2>
        <ServiceCart
          totalSubsidyMonthly={currentResult.totalSubsidyMonthly}
          baseCopayRate={baseCopayRate}
          onCartChange={({ monthlyOutOfPocket, hasSelection }) =>
            setCartOutOfPocket(hasSelection ? monthlyOutOfPocket : null)
          }
        />
        <div className="mt-8">
          <button
            onClick={() => { setCurrentStep('report'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
            className="w-full sm:w-auto inline-flex items-center justify-center min-h-[56px] px-10 bg-brand text-white text-[17px] font-semibold rounded-full hover:bg-brandstrong transition-colors"
          >
            產生 5 年財務報表 →
          </button>
        </div>
      </div>
    );
  };

  // ========== STEP 4: REPORT ========== //
  const renderReportStep = () => {
    if (!currentResult || !selectedPathway) return null;
    return (
      <div className="w-full max-w-3xl lg:max-w-6xl mx-auto px-4">
        <p className="text-[13px] tracking-[0.14em] text-brand font-semibold mb-2">05</p>
        <h2 className="text-[28px] font-bold tracking-tight text-ink mb-6">財務報表</h2>
        <FinancialReport
          careType={selectedPathway}
          monthlyGovSubsidy={currentResult.totalSubsidyMonthly}
          monthlyOutOfPocket={currentResult.outOfPocketMonthly}
          shoppingCartTotal={
            (selectedPathway === "home-care" || selectedPathway === "day-care") && cartOutOfPocket !== null
              ? cartOutOfPocket
              : undefined
          }
          assistiveDeviceQuota={currentResult.assistiveDeviceQuota}
          selectedConditions={selectedConditions}
          cmsLevel={cmsLevel ?? undefined}
          transportRegion={transportRegion}
          assistiveDeviceGroup={assistiveDeviceGroup}
        />
      </div>
    );
  };

  // ========== MAIN RENDER ========== //
  return (
    <main className="min-h-screen">
      {currentStep !== 'landing' && renderProgressHeader()}

      <div className={currentStep === 'landing' ? 'pb-24' : 'pt-5 pb-20'}>
        {currentStep === 'landing' && renderLandingPage()}
        {currentStep === 'pathway' && renderPathwayStep()}
        {currentStep === 'cart' && renderCartStep()}
        {currentStep === 'report' && renderReportStep()}
      </div>

      {/* Sticky CTA for Landing */}
      {currentStep === 'landing' && showStickyCta && !isCalculatorInView && (
        <div className="fixed bottom-0 left-0 right-0 z-40 bg-headerbg backdrop-blur-xl border-t border-hairline">
          <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
            <p className="text-[14px] text-ink">
              30 秒算出每月補助和自付
            </p>
            <button
              onClick={scrollToCalculator}
              className="shrink-0 inline-flex items-center min-h-[44px] px-5 rounded-full bg-brand text-white text-[14px] font-semibold hover:bg-brandstrong transition-colors"
            >
              立即開始 →
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
