"use client";

import { useEffect, useRef, useState } from "react";
import type { CMSLevel, IncomeStatus, CareType } from "@/lib/careLogic";
import Icon, { type IconName } from "./Icon";

// 一次一題的快速試算：3 個白話問題，不秀 CMS 術語。
// 完成後把 careType / cmsLevel / incomeStatus 交給父層，沿用既有試算流程。

interface Option<T> {
  value: T;
  title: string;
  desc: string;
  icon?: IconName;
}

const CARE_OPTIONS: Option<CareType>[] = [
  { value: "home-care", title: "在自己家", desc: "照服員到家裡幫忙", icon: "home" },
  { value: "day-care", title: "白天去日照中心", desc: "白天在中心活動，晚上回家", icon: "users" },
  { value: "foreign-caregiver", title: "請外籍看護", desc: "住在家裡，全天照顧", icon: "heart" },
  { value: "institution", title: "住機構", desc: "護理之家、安養中心", icon: "hospital" },
];

const CMS_OPTIONS: Option<CMSLevel>[] = [
  { value: 2, title: "自己走、自己洗澡吃飯都沒問題", desc: "輕度失能" },
  { value: 4, title: "走路要人扶，洗澡穿衣要幫忙", desc: "中度失能" },
  { value: 6, title: "大多躺床，要人餵飯、翻身", desc: "重度失能" },
  { value: 8, title: "長期臥床，認不得人", desc: "極重度失能" },
];

const INCOME_OPTIONS: Option<IncomeStatus>[] = [
  { value: "general", title: "第三類（一般戶）", desc: "不屬於第一、二類的一般家庭" },
  { value: "mid-low", title: "第二類", desc: "領中低收入老人生活津貼（第 2 款）或身心障礙者生活補助。列冊中低收入戶算第一類，免自付。" },
  { value: "low", title: "第一類", desc: "列冊低收入戶、中低收入戶，或領中低收入老人生活津貼第 1 款。免部分負擔。" },
];

const QUESTIONS = ["長輩現在主要在哪裡接受照顧？", "長輩的生活自理狀況比較像哪一種？", "家裡的收入狀況是？"];

export interface WizardProgress {
  step: number;
  careType: CareType | null;
  cms: CMSLevel | null;
}

export default function QuickWizard({
  onComplete,
  onOpenEstimator,
  estimatorResult,
  onEstimatorConsumed,
  onProgress,
  initialProgress,
}: {
  onComplete: (careType: CareType, cmsLevel: CMSLevel, incomeStatus: IncomeStatus) => void;
  onOpenEstimator: () => void;
  estimatorResult: CMSLevel | null;
  onEstimatorConsumed: () => void;
  onProgress: (p: WizardProgress) => void;
  initialProgress: WizardProgress | null;
}) {
  const [step, setStep] = useState(initialProgress?.step ?? 0);
  const [careType, setCareType] = useState<CareType | null>(initialProgress?.careType ?? null);
  const [cms, setCms] = useState<CMSLevel | null>(initialProgress?.cms ?? null);
  const [flash, setFlash] = useState<string | null>(null);
  const locked = useRef(false);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, []);

  // 從 30 秒評估回來：直接跳到第 3 題
  useEffect(() => {
    if (estimatorResult && step === 1) {
      setCms(estimatorResult);
      onProgress({ step: 2, careType, cms: estimatorResult });
      onEstimatorConsumed();
      setStep(2);
    }
  }, [estimatorResult, step, careType, onEstimatorConsumed, onProgress]);

  const goStep = (next: number, ct: CareType | null, c: CMSLevel | null) => {
    setStep(next);
    onProgress({ step: next, careType: ct, cms: c });
  };

  const pick = (value: CareType | CMSLevel | IncomeStatus) => {
    if (locked.current) return;
    locked.current = true;
    setFlash(String(value));
    timer.current = window.setTimeout(() => {
      setFlash(null);
      locked.current = false;
      if (step === 0) {
        const ct = value as CareType;
        setCareType(ct);
        goStep(1, ct, cms);
      } else if (step === 1) {
        const c = value as CMSLevel;
        setCms(c);
        goStep(2, careType, c);
      } else {
        const income = value as IncomeStatus;
        window.gtag?.("event", "quick_wizard_complete", {
          care_type: careType,
          cms_level: cms,
          income_status: income,
        });
        onComplete(careType!, cms!, income);
      }
    }, 220);
  };

  const options =
    step === 0 ? CARE_OPTIONS : step === 1 ? CMS_OPTIONS : INCOME_OPTIONS;
  const selectedValue =
    step === 0 ? careType : step === 1 ? cms : null;

  return (
    <div>
      {/* 進度 */}
      <div className="flex items-center justify-between mb-2">
        <span className="text-[13px] font-semibold text-ink2" aria-live="polite">
          第 {step + 1} / 3 題
        </span>
        {step > 0 && (
          <button
            onClick={() => goStep(step - 1, careType, cms)}
            className="inline-flex items-center min-h-[44px] px-2 text-[14px] font-medium text-ink2 hover:text-ink transition-colors"
            style={{ WebkitTapHighlightColor: "transparent" }}
          >
            ← 上一題
          </button>
        )}
      </div>
      <div className="h-[3px] bg-hairline overflow-hidden mb-6" role="progressbar" aria-valuenow={step + 1} aria-valuemin={1} aria-valuemax={3}>
        <div
          className="h-full bg-brand transition-all duration-300"
          style={{ width: `${((step + 1) / 3) * 100}%` }}
        />
      </div>

      <h3 className="text-[22px] sm:text-[24px] font-bold text-ink tracking-tight mb-3">
        {QUESTIONS[step]}
      </h3>

      <div role="group" aria-label={QUESTIONS[step]}>
        {options.map((opt) => {
          const isFlash = flash === String(opt.value);
          const isSelected = selectedValue !== null && String(selectedValue) === String(opt.value);
          const active = isFlash || isSelected;
          return (
            <button
              key={String(opt.value)}
              onClick={() => pick(opt.value)}
              aria-pressed={isSelected}
              disabled={locked.current && !isFlash}
              className={`w-full flex items-center gap-4 min-h-[68px] py-3 border-b border-hairline text-left transition-colors active:bg-blockwarm ${
                active ? "bg-blockwarm" : ""
              }`}
              style={{ WebkitTapHighlightColor: "transparent" }}
            >
              {opt.icon && (
                <span className={`shrink-0 ${active ? "text-brand" : "text-ink3"}`}>
                  <Icon name={opt.icon} size={26} />
                </span>
              )}
              <span className="flex-1 min-w-0">
                <span className={`block text-[17px] ${active ? "font-bold text-brand" : "font-semibold text-ink"}`}>
                  {opt.title}
                </span>
                <span className="block text-[13px] text-ink2 mt-0.5">
                  {opt.desc}
                </span>
              </span>
              <span
                className={`shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                  active ? "border-brand" : "border-fieldborder"
                }`}
                aria-hidden="true"
              >
                {active && <span className="w-3 h-3 rounded-full bg-brand" />}
              </span>
            </button>
          );
        })}
      </div>

      {step === 1 && (
        <div className="mt-4">
          <button
            onClick={onOpenEstimator}
            className="inline-flex items-center min-h-[44px] text-[15px] font-medium text-brand hover:underline underline-offset-4"
          >
            不確定？花 30 秒評估 →
          </button>
          <p className="text-[12px] text-ink3 mt-1">
            這是粗估，實際等級以照管中心評估為準。
          </p>
        </div>
      )}
    </div>
  );
}
