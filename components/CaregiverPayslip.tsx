"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Icon from "@/components/Icon";
import {
  PAYSLIP_LABELS,
  WORKER_NHI_MONTHLY_COPAY,
  buildPayslipText,
  computeEmployerCost,
  computePayslip,
  countSundays,
  formatMonthLabel,
  NATIONALITY_LANGUAGE,
  resolveNationality,
  type CaregiverNationality,
  type PaymentMethod,
  type PayslipLanguage,
} from "@/lib/caregiverPayslip";
import { downloadPayslipPdf } from "@/lib/payslipPdf";
import { buildPaydayIcs, decodePayslipConfirm, encodePayslipConfirm, type PayslipConfirmPayload } from "@/lib/payslipConfirm";
import { FOREIGN_CAREGIVER_2026 } from "@/lib/policyData";
import Link from "next/link";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

const STORAGE_KEY = "carepilot_payslip_settings";

const NATIONALITIES: { value: CaregiverNationality; label: string }[] = [
  { value: "id", label: "印尼" },
  { value: "vn", label: "越南" },
  { value: "ph", label: "菲律賓" },
  { value: "th", label: "泰國" },
  { value: "other", label: "其他（英文）" },
];

function currentMonthValue(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

function money(n: number): string {
  return `$${n.toLocaleString()}`;
}

interface SavedSettings {
  name?: string;
  employerName?: string;
  paymentMethod?: PaymentMethod;
  roomBoardFee?: number;
  monthlyWage?: number;
  nationality?: CaregiverNationality;
  /** 舊版設定只存 language，讀取時對應回國籍 */
  language?: PayslipLanguage;
  nhiCopayEnabled?: boolean;
  bonusLabel?: string;
  stabilityFeeExempt?: boolean;
}

function Stepper({
  label,
  hint,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  hint?: string;
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
}) {
  const btn =
    "w-11 h-11 shrink-0 inline-flex items-center justify-center rounded-md border border-apple-gray-300 text-[20px] font-semibold text-apple-gray-700 bg-white disabled:opacity-30 active:bg-teal-50";
  return (
    <div className="flex items-center justify-between gap-3 py-3 border-b border-hairline last:border-b-0">
      <div className="min-w-0">
        <div className="text-[15px] font-medium text-apple-gray-900">{label}</div>
        {hint && <div className="text-[13px] text-apple-gray-500 mt-0.5">{hint}</div>}
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          aria-label={`${label}減少一天`}
          className={btn}
          disabled={value <= min}
          onClick={() => onChange(Math.max(min, value - 1))}
        >
          −
        </button>
        <span className="w-12 text-center text-[17px] font-bold text-apple-gray-900 tabular-nums">
          {value} 天
        </span>
        <button
          type="button"
          aria-label={`${label}增加一天`}
          className={btn}
          disabled={value >= max}
          onClick={() => onChange(Math.min(max, value + 1))}
        >
          ＋
        </button>
      </div>
    </div>
  );
}

function Toggle({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="w-full flex items-center justify-between gap-3 py-3 border-b border-hairline last:border-b-0 text-left min-h-[44px]"
    >
      <span className="min-w-0">
        <span className="block text-[15px] font-medium text-apple-gray-900">{label}</span>
        {hint && <span className="block text-[13px] text-apple-gray-500 mt-0.5">{hint}</span>}
      </span>
      <span
        aria-hidden="true"
        className={`relative w-12 h-7 shrink-0 rounded-full transition-colors ${checked ? "bg-teal-600" : "bg-apple-gray-300"}`}
      >
        <span
          className={`absolute top-0.5 w-6 h-6 rounded-full bg-white shadow transition-all ${checked ? "left-[22px]" : "left-0.5"}`}
        />
      </span>
    </button>
  );
}

const inputClass =
  "w-full min-h-[48px] rounded-md border border-apple-gray-300 bg-white px-3 text-[16px] text-apple-gray-900 outline-none focus:border-teal-600";
const labelClass = "block text-[14px] font-medium text-apple-gray-700 mb-1.5";

export default function CaregiverPayslip() {
  const [month, setMonth] = useState(currentMonthValue);
  const [name, setName] = useState("");
  const [employerName, setEmployerName] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cash");
  const [roomBoardFee, setRoomBoardFee] = useState(0);
  const [pdfState, setPdfState] = useState<"idle" | "working" | "failed">("idle");
  const [monthlyWage, setMonthlyWage] = useState<number>(
    FOREIGN_CAREGIVER_2026.contractMonthlyWage,
  );
  const [nationality, setNationality] = useState<CaregiverNationality>("id");
  const language: PayslipLanguage = NATIONALITY_LANGUAGE[nationality];
  const [restDaysWorked, setRestDaysWorked] = useState(0);
  const [annualLeaveCashDays, setAnnualLeaveCashDays] = useState(0);
  const [bonusAmount, setBonusAmount] = useState(0);
  const [bonusLabel, setBonusLabel] = useState("");
  const [nhiCopayEnabled, setNhiCopayEnabled] = useState(true);
  const [stabilityFeeExempt, setStabilityFeeExempt] = useState(false);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");
  const [exampleLoaded, setExampleLoaded] = useState(false);
  const [payday, setPayday] = useState(5);
  const [confirmState, setConfirmState] = useState<"idle" | "copied">("idle");
  const [incomingConfirm, setIncomingConfirm] = useState<PayslipConfirmPayload | null>(null);
  const [doneLink, setDoneLink] = useState("");

  // 試用範例：月薪 20,000、休假未休 4 天、扣健保 458 → 實領 22,210
  const loadExample = () => {
    setMonthlyWage(20000);
    setRestDaysWorked(4);
    setAnnualLeaveCashDays(0);
    setBonusAmount(0);
    setBonusLabel("");
    setNhiCopayEnabled(true);
    setRoomBoardFee(0);
    setExampleLoaded(true);
  };
  const clearExample = () => {
    setRestDaysWorked(0);
    setAnnualLeaveCashDays(0);
    setBonusAmount(0);
    setExampleLoaded(false);
  };
  const hydrated = useRef(false);

  // 帶入上次設定（月薪、姓名、語言、扣款習慣）；月份永遠預設當月
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as SavedSettings;
        if (typeof saved.name === "string") setName(saved.name);
        if (typeof saved.employerName === "string") setEmployerName(saved.employerName);
        if (saved.paymentMethod === "cash" || saved.paymentMethod === "bank")
          setPaymentMethod(saved.paymentMethod);
        if (typeof saved.roomBoardFee === "number" && saved.roomBoardFee >= 0)
          setRoomBoardFee(saved.roomBoardFee);
        if (typeof saved.monthlyWage === "number" && saved.monthlyWage > 0)
          setMonthlyWage(saved.monthlyWage);
        setNationality(resolveNationality(saved));
        if (typeof saved.nhiCopayEnabled === "boolean")
          setNhiCopayEnabled(saved.nhiCopayEnabled);
        if (typeof saved.bonusLabel === "string") setBonusLabel(saved.bonusLabel);
        if (typeof saved.stabilityFeeExempt === "boolean")
          setStabilityFeeExempt(saved.stabilityFeeExempt);
      }
    } catch {
      // localStorage 不可用就用預設值
    }
    hydrated.current = true;
  }, []);

  useEffect(() => {
    if (!hydrated.current) return;
    try {
      const settings: SavedSettings = {
        name,
        employerName,
        paymentMethod,
        roomBoardFee,
        monthlyWage,
        nationality,
        language,
        nhiCopayEnabled,
        bonusLabel,
        stabilityFeeExempt,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // 存不進去不影響使用
    }
  }, [
    name,
    employerName,
    paymentMethod,
    roomBoardFee,
    monthlyWage,
    nationality,
    language,
    nhiCopayEnabled,
    bonusLabel,
    stabilityFeeExempt,
  ]);

  const result = useMemo(
    () =>
      computePayslip(
        {
          monthlyWage,
          restDaysWorked,
          annualLeaveCashDays,
          bonusAmount,
          bonusLabel,
          nhiCopayEnabled,
          roomBoardFee,
        },
        language,
      ),
    [
      monthlyWage,
      restDaysWorked,
      annualLeaveCashDays,
      bonusAmount,
      bonusLabel,
      nhiCopayEnabled,
      roomBoardFee,
      language,
    ],
  );

  const employerCost = useMemo(
    () =>
      computeEmployerCost(result.netPay, {
        stabilityFeeExempt,
        workerNhiCopay: nhiCopayEnabled ? WORKER_NHI_MONTHLY_COPAY : 0,
      }),
    [result.netPay, stabilityFeeExempt, nhiCopayEnabled],
  );

  const sundays = useMemo(() => {
    const match = /^(\d{4})-(\d{2})$/.exec(month);
    if (!match) return null;
    return countSundays(Number(match[1]), Number(match[2]));
  }, [month]);

  const payslipText = buildPayslipText({
    monthValue: month,
    name,
    language,
    result,
    paymentMethod,
    employerName,
  });
  const lineShareUrl = `https://line.me/R/msg/text/?${encodeURIComponent(payslipText)}`;

  useEffect(() => {
    const match = /#confirm=([A-Za-z0-9_.-]+)/.exec(window.location.hash);
    if (match) setIncomingConfirm(decodePayslipConfirm(match[1]));
  }, []);

  const trackGenerate = (action: "print" | "copy" | "line" | "pdf" | "ics" | "confirm_link" | "confirm_done") => {
    window.gtag?.("event", "payslip_generate", { action });
  };

  const handlePdf = async () => {
    trackGenerate("pdf");
    setPdfState("working");
    try {
      await downloadPayslipPdf({
        monthValue: month,
        name,
        employerName,
        language,
        paymentMethod,
        result,
      });
      setPdfState("idle");
    } catch {
      setPdfState("failed");
      setTimeout(() => setPdfState("idle"), 4000);
    }
  };

  const handlePrint = () => {
    trackGenerate("print");
    window.print();
  };

  const handleIcs = () => {
    trackGenerate("ics");
    const blob = new Blob([buildPaydayIcs(payday)], { type: "text/calendar" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "carepilot-payday.ics";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleConfirmLink = async () => {
    trackGenerate("confirm_link");
    const code = encodePayslipConfirm({ month, net: result.netPay, lang: language, name: name.trim() || undefined });
    const url = `${window.location.origin}/tools/caregiver-payslip#confirm=${code}`;
    try {
      await navigator.clipboard.writeText(url);
      setConfirmState("copied");
      setTimeout(() => setConfirmState("idle"), 3000);
    } catch {
      window.prompt("複製這個確認連結傳給看護", url);
    }
  };

  const handleConfirmDone = () => {
    if (!incomingConfirm) return;
    trackGenerate("confirm_done");
    const code = encodePayslipConfirm({ ...incomingConfirm, done: true });
    setDoneLink(`${window.location.origin}/tools/caregiver-payslip#confirm=${code}`);
  };

  const handleCopy = async () => {
    trackGenerate("copy");
    try {
      await navigator.clipboard.writeText(payslipText);
      setCopyState("copied");
    } catch {
      // iPhone Safari 等環境 clipboard 可能被擋，退回舊式複製
      try {
        const ta = document.createElement("textarea");
        ta.value = payslipText;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand("copy");
        document.body.removeChild(ta);
        setCopyState(ok ? "copied" : "failed");
      } catch {
        setCopyState("failed");
      }
    }
    setTimeout(() => setCopyState("idle"), 3000);
  };

  const parseMoney = (raw: string): number => {
    const n = Number(raw.replace(/[^\d]/g, ""));
    return Number.isFinite(n) ? n : 0;
  };

  const labels = PAYSLIP_LABELS;

  return (
    <div>
      {incomingConfirm && (
        <section aria-label="薪資確認" className="print:hidden mb-8 border-t-2 border-ink pt-5">
          {incomingConfirm.done ? (
            <p className="text-[17px] font-semibold text-ink">
              已確認收到：{incomingConfirm.month} 薪資實領 {money(incomingConfirm.net)}
              {incomingConfirm.name ? `（${incomingConfirm.name}）` : ""}。這個月結清了。
            </p>
          ) : (
            <div>
              <p className="text-[17px] font-semibold text-ink">
                薪資確認 Salary confirmation：{incomingConfirm.month} 實領 Net pay {money(incomingConfirm.net)}
                {incomingConfirm.name ? `（${incomingConfirm.name}）` : ""}
              </p>
              <p className="text-[14px] text-apple-gray-600 mt-1">金額正確就點「已收到」，把回傳連結傳回給雇主。Sudah terima gaji, tekan tombol di bawah.</p>
              {!doneLink ? (
                <button type="button" onClick={handleConfirmDone} className="mt-3 min-h-[52px] px-6 rounded-md bg-teal-700 text-white text-[16px] font-semibold">
                  已收到 Received
                </button>
              ) : (
                <p className="mt-3 text-[14px] break-all">
                  把這個連結傳回給雇主：<a className="text-teal-800 underline" href={doneLink}>{doneLink}</a>
                </p>
              )}
            </div>
          )}
        </section>
      )}
      <div className="grid lg:grid-cols-2 gap-10 items-start">
        {/* ===== 輸入區（不列印） ===== */}
        <div className="print:hidden">
          <div className="flex flex-wrap items-center gap-2 mb-6">
            <button
              type="button"
              onClick={loadExample}
              className="min-h-[48px] px-4 rounded-md border border-teal-700 text-teal-800 bg-white text-[15px] font-semibold active:bg-teal-50"
            >
              看範例（實領 $22,210）
            </button>
            {exampleLoaded && (
              <button
                type="button"
                onClick={clearExample}
                className="min-h-[48px] px-4 rounded-md text-apple-gray-600 text-[15px] font-medium active:bg-apple-gray-100"
              >
                清除範例
              </button>
            )}
            <span className="text-[13px] text-apple-gray-500">免費・免註冊・30 秒出 PDF</span>
          </div>
          <section aria-label="基本資料">
            <h2 className="text-[18px] font-bold text-apple-gray-900 mb-4">1. 基本資料</h2>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="payslip-month" className={labelClass}>
                  薪資月份
                </label>
                <input
                  id="payslip-month"
                  type="month"
                  className={inputClass}
                  value={month}
                  suppressHydrationWarning
                  onChange={(e) => setMonth(e.target.value)}
                />
              </div>
              <div>
                <label htmlFor="payslip-wage" className={labelClass}>
                  約定月薪（元）
                </label>
                <input
                  id="payslip-wage"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  className={inputClass}
                  value={monthlyWage || ""}
                  placeholder="20000"
                  onChange={(e) => setMonthlyWage(parseMoney(e.target.value))}
                />
              </div>
            </div>
            <p className="text-[13px] text-apple-gray-500 mt-2">
              家事移工月薪下限 $20,000（勞動力發展署）。契約約定更高就填契約金額。
            </p>
            {monthlyWage > 0 && monthlyWage < 20000 && (
              <p role="alert" className="text-[14px] font-medium text-red-700 mt-2">
                你填的月薪低於法定下限 $20,000，低於下限的約定無效，實領會被認定未全額給付。請改填契約金額（至少 $20,000）。
              </p>
            )}
            <div className="mt-4">
              <label htmlFor="payslip-name" className={labelClass}>
                看護姓名（選填）
              </label>
              <input
                id="payslip-name"
                type="text"
                className={inputClass}
                value={name}
                placeholder="例：Sari"
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="mt-4">
              <label htmlFor="payslip-employer" className={labelClass}>
                雇主名稱（選填）
              </label>
              <input
                id="payslip-employer"
                type="text"
                className={inputClass}
                value={employerName}
                placeholder="例：陳小明"
                onChange={(e) => setEmployerName(e.target.value)}
              />
            </div>
            <div className="mt-4">
              <span className={labelClass}>工資給付方式</span>
              <div className="grid grid-cols-2 gap-2" role="group" aria-label="工資給付方式">
                {(
                  [
                    { value: "cash", label: "現金" },
                    { value: "bank", label: "匯款" },
                  ] as { value: PaymentMethod; label: string }[]
                ).map((m) => (
                  <button
                    key={m.value}
                    type="button"
                    aria-pressed={paymentMethod === m.value}
                    onClick={() => setPaymentMethod(m.value)}
                    className={`min-h-[48px] rounded-md border text-[15px] font-semibold transition-colors ${
                      paymentMethod === m.value
                        ? "bg-teal-700 border-teal-700 text-white"
                        : "bg-white border-apple-gray-300 text-apple-gray-700 active:bg-teal-50"
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
              <p className="text-[13px] text-apple-gray-500 mt-2">
                法規預設現金直接給付；改匯款要另外留匯款證明給看護、自己保存一份。
              </p>
            </div>
            <div className="mt-4">
              <span className={labelClass}>看護國籍（薪資單自動中文＋母語）</span>
              <div className="grid grid-cols-3 gap-2" role="group" aria-label="看護國籍">
                {NATIONALITIES.map((l) => (
                  <button
                    key={l.value}
                    type="button"
                    aria-pressed={nationality === l.value}
                    onClick={() => setNationality(l.value)}
                    className={`min-h-[48px] rounded-md border text-[15px] font-semibold transition-colors ${
                      nationality === l.value
                        ? "bg-teal-700 border-teal-700 text-white"
                        : "bg-white border-apple-gray-300 text-apple-gray-700 active:bg-teal-50"
                    }`}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
            </div>
          </section>

          <section aria-label="加項" className="mt-10">
            <h2 className="text-[18px] font-bold text-apple-gray-900 mb-1">2. 這個月多給的</h2>
            <p className="text-[14px] text-apple-gray-500 mb-2">
              休假沒休、出來工作，要給加班費：月薪 ÷ 30 = 每天 {money(result.overtimeDaily)}。
            </p>
            <Stepper
              label="休假未休天數"
              hint={
                sundays !== null
                  ? `本月有 ${sundays} 個星期日。整月沒休就填 ${sundays} 天。`
                  : undefined
              }
              value={restDaysWorked}
              min={0}
              max={6}
              onChange={setRestDaysWorked}
            />
            {sundays !== null && sundays > 0 && restDaysWorked !== sundays && (
              <button
                type="button"
                onClick={() => setRestDaysWorked(Math.min(6, sundays))}
                className="min-h-[48px] px-4 mt-1 rounded-md border border-teal-700 text-teal-800 bg-white text-[15px] font-semibold active:bg-teal-50"
              >
                整月未休，一鍵帶入 {sundays} 天
              </button>
            )}
            <Stepper
              label="特休未休折現天數"
              hint="特休沒休完、換成錢給他時填，沒有就 0。"
              value={annualLeaveCashDays}
              min={0}
              max={14}
              onChange={setAnnualLeaveCashDays}
            />
            <div className="grid grid-cols-2 gap-3 mt-4">
              <div>
                <label htmlFor="payslip-bonus-label" className={labelClass}>
                  獎金/其他加項名稱
                </label>
                <input
                  id="payslip-bonus-label"
                  type="text"
                  className={inputClass}
                  value={bonusLabel}
                  placeholder="例：年終獎金"
                  onChange={(e) => setBonusLabel(e.target.value)}
                />
              </div>
              <div>
                <label htmlFor="payslip-bonus-amount" className={labelClass}>
                  金額（元）
                </label>
                <input
                  id="payslip-bonus-amount"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  className={inputClass}
                  value={bonusAmount || ""}
                  placeholder="0"
                  onChange={(e) => setBonusAmount(parseMoney(e.target.value))}
                />
              </div>
            </div>
          </section>

          <section aria-label="扣款" className="mt-10">
            <h2 className="text-[18px] font-bold text-apple-gray-900 mb-1">3. 從薪資扣的</h2>
            <p className="text-[14px] text-apple-gray-500 mb-2">
              只能扣依法該扣的，不能無故扣減薪資。
            </p>
            <Toggle
              label={`健保自付 ${money(WORKER_NHI_MONTHLY_COPAY)}`}
              hint="移工自己負擔的那份健保費，每月固定從薪資扣。"
              checked={nhiCopayEnabled}
              onChange={setNhiCopayEnabled}
            />
            <div className="mt-4">
              <label htmlFor="payslip-room-board" className={labelClass}>
                膳宿費（元，選填）
              </label>
              <input
                id="payslip-room-board"
                type="number"
                inputMode="numeric"
                min={0}
                className={inputClass}
                value={roomBoardFee || ""}
                placeholder="0"
                onChange={(e) => setRoomBoardFee(parseMoney(e.target.value))}
              />
              <p className="text-[13px] text-apple-gray-500 mt-2">
                家庭看護實務上不宜扣膳宿費，勞動契約有約定才填，沒有就留 0。
              </p>
            </div>
            <p className="text-[13px] text-apple-gray-500 mt-3 leading-relaxed">
              仲介服務費、貸款、體檢費都不能從看護薪水代扣——勞動部明定不可代扣，
              扣了算未全額給付工資，可罰 6–30 萬元並廢止聘僱許可。看護付給仲介的
              服務費有法定上限（第 1 年每月 $1,800、第 2 年 $1,700、第 3 年起 $1,500），
              由看護自己繳；仲介要求你代扣，打 1955 問清楚再處理。
            </p>
          </section>
        </div>

        {/* ===== 薪資單預覽＋動作 ===== */}
        <div className="lg:sticky lg:top-24">
          <div
            id="payslip-doc"
            className="bg-white text-black border border-apple-gray-300 rounded-md p-5 sm:p-7 print:border-black print:rounded-none"
          >
            <div className="text-center pb-4 border-b-2 border-black">
              <div className="text-[22px] font-bold tracking-wide">
                {labels.title.zh}
                <span className="ml-2 text-[16px] font-semibold text-apple-gray-600 print:text-black">
                  {labels.title[language]}
                </span>
              </div>
              <div className="text-[14px] mt-1.5" suppressHydrationWarning>
                {labels.month.zh} {labels.month[language]}：{formatMonthLabel(month)}
                {name.trim() && (
                  <>
                    <span className="mx-2 text-apple-gray-400">|</span>
                    {labels.name.zh} {labels.name[language]}：{name.trim()}
                  </>
                )}
              </div>
            </div>

            <table className="w-full text-[15px] mt-2">
              <tbody>
                {result.earnings.map((l) => (
                  <tr key={l.key} className="border-b border-apple-gray-200 print:border-gray-300">
                    <td className="py-2.5 pr-2">
                      {l.labelZh}
                      <span className="block text-[13px] text-apple-gray-500 print:text-black">
                        {l.labelForeign}
                        {l.detail && <span className="ml-1.5">（{l.detail}）</span>}
                      </span>
                    </td>
                    <td className="py-2.5 text-right font-semibold tabular-nums whitespace-nowrap">
                      {money(l.amount)}
                    </td>
                  </tr>
                ))}
                <tr className="border-b border-apple-gray-200 print:border-gray-300">
                  <td className="py-2.5 pr-2 font-semibold">
                    {labels.grossPay.zh}
                    <span className="block text-[13px] font-normal text-apple-gray-500 print:text-black">
                      {labels.grossPay[language]}
                    </span>
                  </td>
                  <td className="py-2.5 text-right font-bold tabular-nums whitespace-nowrap">
                    {money(result.grossPay)}
                  </td>
                </tr>
                {result.deductions.map((l) => (
                  <tr key={l.key} className="border-b border-apple-gray-200 print:border-gray-300">
                    <td className="py-2.5 pr-2">
                      {l.labelZh}
                      <span className="block text-[13px] text-apple-gray-500 print:text-black">
                        {l.labelForeign}
                      </span>
                    </td>
                    <td className="py-2.5 text-right font-semibold tabular-nums whitespace-nowrap">
                      −{money(l.amount)}
                    </td>
                  </tr>
                ))}
                {result.deductions.length > 0 && (
                  <tr className="border-b border-apple-gray-200 print:border-gray-300">
                    <td className="py-2.5 pr-2 font-semibold">
                      {labels.totalDeductions.zh}
                      <span className="block text-[13px] font-normal text-apple-gray-500 print:text-black">
                        {labels.totalDeductions[language]}
                      </span>
                    </td>
                    <td className="py-2.5 text-right font-bold tabular-nums whitespace-nowrap">
                      −{money(result.totalDeductions)}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>

            <div className="flex items-end justify-between gap-3 pt-4">
              <div>
                <div className="text-[16px] font-bold">
                  {labels.netPay.zh}
                  <span className="block text-[13px] font-normal text-apple-gray-500 print:text-black">
                    {labels.netPay[language]}
                  </span>
              </div>
              </div>
              <div className="text-[44px] leading-none font-bold text-teal-700 print:text-black tabular-nums">
                {money(result.netPay)}
              </div>
            </div>

            <div className="mt-4 text-[14px]">
              {labels.paymentMethod.zh} {labels.paymentMethod[language]}：
              <span className="font-semibold">
                {paymentMethod === "bank"
                  ? `${labels.bankTransfer.zh} ${labels.bankTransfer[language]}`
                  : `${labels.cash.zh} ${labels.cash[language]}`}
              </span>
              {employerName.trim() && (
                <span className="block mt-1">
                  {labels.employer.zh} {labels.employer[language]}：
                  <span className="font-semibold">{employerName.trim()}</span>
                </span>
              )}
            </div>

            <div className="mt-4 print:hidden">
              <p className="text-[16px] font-medium text-apple-gray-900 leading-relaxed" data-testid="payslip-judgment">
                這個月實領 {money(result.netPay)}，下載 PDF 或印出來兩邊簽名，這個月就結清了。
              </p>
              <p className="text-[13px] text-apple-gray-500 leading-relaxed mt-1" data-testid="payslip-assumption">
                以月薪 {money(monthlyWage)}、休假未休 {restDaysWorked} 天
                {annualLeaveCashDays > 0 && `、特休折現 ${annualLeaveCashDays} 天`}
                {nhiCopayEnabled ? `、扣健保自付 ${money(WORKER_NHI_MONTHLY_COPAY)}` : "、未扣健保自付"}
                試算。
              </p>
            </div>

            <div className="grid grid-cols-2 gap-6 mt-10 text-[14px]">
              <div>
                {labels.signature.zh} {labels.signature[language]}：
                <div className="border-b border-black h-10" />
              </div>
              <div>
                {labels.date.zh} {labels.date[language]}：
                <div className="border-b border-black h-10" />
              </div>
            </div>

            <p className="mt-6 text-[12px] leading-relaxed text-apple-gray-500 print:text-black">
              {labels.retentionNote.zh}
              <span className="block">{labels.retentionNote[language]}</span>
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 mt-4 print:hidden">
            <button
              type="button"
              onClick={handlePdf}
              disabled={pdfState === "working"}
              className="min-h-[52px] rounded-md bg-teal-700 hover:bg-teal-800 disabled:opacity-60 text-white text-[15px] font-semibold inline-flex items-center justify-center gap-1.5 px-2"
            >
              <Icon name="download" size={18} />
              {pdfState === "working" ? "產生中…" : "下載 PDF"}
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="min-h-[52px] rounded-md border border-teal-700 text-teal-800 bg-white text-[15px] font-semibold inline-flex items-center justify-center gap-1.5 px-2 active:bg-teal-50"
            >
              <Icon name="printer" size={18} />
              列印簽收
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="min-h-[52px] rounded-md border border-teal-700 text-teal-800 bg-white text-[15px] font-semibold inline-flex items-center justify-center gap-1.5 px-2 active:bg-teal-50"
            >
              <Icon name="clipboard" size={18} />
              {copyState === "copied" ? "已複製" : "複製文字"}
            </button>
            <a
              href={lineShareUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackGenerate("line")}
              className="min-h-[52px] rounded-md border border-teal-700 text-teal-800 bg-white text-[15px] font-semibold inline-flex items-center justify-center gap-1.5 px-2 active:bg-teal-50"
            >
              <Icon name="chat" size={18} />
              傳到 LINE
            </a>
          </div>
          <div className="flex flex-wrap items-center gap-2 mt-2 print:hidden">
            <button type="button" onClick={handleConfirmLink} className="min-h-[52px] px-4 rounded-md border border-teal-700 text-teal-800 bg-white text-[15px] font-semibold active:bg-teal-50">
              {confirmState === "copied" ? "確認連結已複製" : "產生確認連結給看護"}
            </button>
            <label className="inline-flex items-center gap-2 text-[14px] text-apple-gray-700">
              每月
              <select aria-label="發薪日" value={payday} onChange={(e) => setPayday(Number(e.target.value))} className="min-h-[52px] rounded-md border border-apple-gray-300 bg-white px-2 text-[15px]">
                {[1, 5, 10, 15, 20, 25].map((d) => (
                  <option key={d} value={d}>{d} 日</option>
                ))}
              </select>
              發薪
            </label>
            <button type="button" onClick={handleIcs} className="min-h-[52px] px-4 rounded-md border border-teal-700 text-teal-800 bg-white text-[15px] font-semibold active:bg-teal-50">
              加入手機行事曆提醒
            </button>
          </div>
          {pdfState === "failed" && (
            <p className="text-[14px] text-red-700 mt-2 print:hidden">
              PDF 產生失敗，改用「列印簽收」存成 PDF。
            </p>
          )}
          {copyState === "failed" && (
            <p className="text-[14px] text-red-700 mt-2 print:hidden">
              複製被瀏覽器擋下了，改用「列印簽收」存成 PDF，或截圖傳給家人。
            </p>
          )}
          <p className="text-[13px] text-apple-gray-500 mt-3 leading-relaxed print:hidden">
            設定會記在這台裝置，下個月打開自動帶入月薪、姓名和扣款習慣，改天數就能印。
          </p>
        </div>
      </div>

      {/* ===== 雇主本月總支出（不印在薪資單上） ===== */}
      <section aria-label="雇主本月總支出" className="mt-12 print:hidden">
        <h2 className="text-[18px] font-bold text-apple-gray-900 mb-1">
          你這個月總共要出多少
        </h2>
        <p className="text-[14px] text-apple-gray-500 mb-3">
          下面這幾筆是雇主另外繳給政府的，不從看護薪資扣，也不會印在上面的薪資單。
        </p>
        <div className="max-w-xl">
          <dl className="text-[15px]">
            <div className="flex justify-between py-2.5 border-b border-hairline">
              <dt className="text-apple-gray-700">付給看護（實領金額）</dt>
              <dd className="font-semibold tabular-nums">{money(employerCost.netPay)}</dd>
            </div>
            {employerCost.workerNhiCopay > 0 && (
              <div className="flex justify-between py-2.5 border-b border-hairline">
                <dt className="text-apple-gray-700">
                  代扣健保自付（隨健保繳款單繳出）
                  <span className="block text-[13px] text-apple-gray-500">
                    從薪資扣下後仍要繳給健保署，不是雇主省下的錢
                  </span>
                </dt>
                <dd className="font-semibold tabular-nums">{money(employerCost.workerNhiCopay)}</dd>
              </div>
            )}
            <div className="flex justify-between py-2.5 border-b border-hairline">
              <dt className="text-apple-gray-700">
                就業安定費
                <span className="block text-[13px] text-apple-gray-500">
                  每 3 個月寄一次繳費單
                </span>
              </dt>
              <dd className="font-semibold tabular-nums">
                {employerCost.employmentStabilityFee > 0
                  ? money(employerCost.employmentStabilityFee)
                  : "免繳"}
              </dd>
            </div>
            <div className="flex justify-between py-2.5 border-b border-hairline">
              <dt className="text-apple-gray-700">
                雇主健保費
                <span className="block text-[13px] text-apple-gray-500">
                  每 2 個月寄一次繳費單
                </span>
              </dt>
              <dd className="font-semibold tabular-nums">{money(employerCost.employerNhi)}</dd>
            </div>
            <div className="flex justify-between py-2.5 border-b border-hairline">
              <dt className="text-apple-gray-700">
                職災保險費（估算）
                <span className="block text-[13px] text-apple-gray-500">
                  勞保局每 3 個月寄一次繳費單
                </span>
              </dt>
              <dd className="font-semibold tabular-nums">
                約 {money(employerCost.occupationalInsurance)}
              </dd>
            </div>
            <div className="flex justify-between items-baseline py-3">
              <dt className="font-bold text-apple-gray-900">本月總支出</dt>
              <dd className="text-[24px] font-bold text-teal-700 tabular-nums">
                {money(employerCost.total)}
              </dd>
            </div>
          </dl>
          <Toggle
            label="低收入戶／中低收入戶，免繳就業安定費"
            checked={stabilityFeeExempt}
            onChange={setStabilityFeeExempt}
          />
          <p className="text-[13px] text-apple-gray-500 mt-2 leading-relaxed">
            健保與職災是估算金額，實際以繳費單為準。總支出不含意外險月攤（約 33 元）與雇主仲介服務費月攤（約 167 元），加上這兩筆約 200 元，就是站上 26,352 元情境的口徑。繳費單沒收到或金額對不上，打 1955 問。
          </p>
        </div>
      </section>

      {/* 手機底部固定列：填到哪都看得到實領、一鍵下載，不用捲回預覽 */}
      <div className="fixed bottom-0 inset-x-0 z-40 lg:hidden print:hidden bg-white/95 backdrop-blur border-t border-apple-gray-300 px-4 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
        <div className="flex items-center gap-3 max-w-xl mx-auto">
          <div className="min-w-0">
            <div className="text-[12px] text-apple-gray-500 leading-tight">這個月實領</div>
            <div className="text-[20px] leading-tight font-bold text-teal-700 tabular-nums">{money(result.netPay)}</div>
          </div>
          <button
            type="button"
            onClick={handlePdf}
            disabled={pdfState === "working"}
            className="ml-auto shrink-0 min-h-[48px] px-5 rounded-md bg-teal-700 disabled:opacity-60 text-white text-[15px] font-semibold inline-flex items-center justify-center gap-1.5"
          >
            <Icon name="download" size={18} />
            {pdfState === "working" ? "產生中…" : "下載 PDF"}
          </button>
        </div>
      </div>
      <div className="h-24 lg:hidden print:hidden" aria-hidden="true" />

      {/* ===== 雇主文件包 ===== */}
      <section aria-label="雇主文件包" className="mt-12 print:hidden">
        <h2 className="text-[18px] font-bold text-apple-gray-900 mb-1">雇主文件包</h2>
        <p className="text-[14px] text-apple-gray-500 mb-3">
          跟薪資單同一套設定與語言，雙語 PDF 直接下載保存。
        </p>
        <div className="max-w-xl">
          {[
            { href: "/tools/caregiver-payslip/rest-record", label: "休假紀錄表", desc: "每月星期日休了沒、未休加班費多少，雙方簽名確認" },
            { href: "/tools/caregiver-payslip/settlement", label: "期滿／離職結算單", desc: "最後月薪、未休假與特休折現、扣健保，實領一次結清" },
            { href: "/tools/caregiver-payslip/annual-record", label: "12 個月年度薪資紀錄", desc: "一整年每月實領一頁看完，保存五年不用翻十二張" },
          ].map((d) => (
            <Link
              key={d.href}
              href={d.href}
              className="flex items-center gap-4 min-h-[64px] border-b border-hairline group"
            >
              <span className="flex-1 min-w-0">
                <span className="block text-[16px] font-semibold text-apple-gray-900 group-hover:text-teal-700">{d.label}</span>
                <span className="block text-[13px] text-apple-gray-500">{d.desc}</span>
              </span>
              <span className="text-apple-gray-400 text-[20px] shrink-0" aria-hidden="true">›</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
