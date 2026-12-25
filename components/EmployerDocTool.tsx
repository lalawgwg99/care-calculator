"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  NATIONALITY_LANGUAGE,
  resolveNationality,
  type CaregiverNationality,
} from "@/lib/caregiverPayslip";
import {
  buildAnnualRecordDoc,
  buildRestRecordDoc,
  buildSettlementDoc,
  computeAnnualRecord,
  computeSettlement,
  sundaysOfMonth,
  type EmployerDoc,
  type EmployerDocKind,
} from "@/lib/employerDocs";
import { downloadEmployerDocPdf } from "@/lib/payslipPdf";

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

const inputClass =
  "w-full min-h-[48px] rounded-md border border-apple-gray-300 bg-white px-3 text-[16px] text-apple-gray-900 outline-none focus:border-teal-600";
const labelClass = "block text-[14px] font-medium text-apple-gray-700 mb-1.5";

function money(n: number): string {
  return `$${n.toLocaleString()}`;
}
function currentMonthValue(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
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
        <button type="button" aria-label={`${label}減少`} className={btn} disabled={value <= min} onClick={() => onChange(Math.max(min, value - 1))}>−</button>
        <span className="w-12 text-center text-[17px] font-bold tabular-nums">{value} 天</span>
        <button type="button" aria-label={`${label}增加`} className={btn} disabled={value >= max} onClick={() => onChange(Math.min(max, value + 1))}>＋</button>
      </div>
    </div>
  );
}

export default function EmployerDocTool({ kind }: { kind: EmployerDocKind }) {
  const [name, setName] = useState("");
  const [employerName, setEmployerName] = useState("");
  const [monthlyWage, setMonthlyWage] = useState(20000);
  const [nationality, setNationality] = useState<CaregiverNationality>("id");
  const language = NATIONALITY_LANGUAGE[nationality];
  const [pdfState, setPdfState] = useState<"idle" | "working" | "failed">("idle");
  const hydrated = useRef(false);

  // 休假紀錄
  const [month, setMonth] = useState(currentMonthValue);
  const [workedDays, setWorkedDays] = useState<Set<number>>(new Set());
  // 結算單
  const [finalWorkedDays, setFinalWorkedDays] = useState(30);
  const [restDaysWorked, setRestDaysWorked] = useState(0);
  const [annualLeaveDays, setAnnualLeaveDays] = useState(0);
  const [bonusAmount, setBonusAmount] = useState(0);
  const [nhiEnabled, setNhiEnabled] = useState(true);
  // 年度紀錄
  const [year, setYear] = useState(() => new Date().getFullYear());
  const [restPerMonth, setRestPerMonth] = useState<number[]>(Array(12).fill(4));

  // 共用薪資單設定
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as Record<string, unknown>;
        if (typeof saved.name === "string") setName(saved.name);
        if (typeof saved.employerName === "string") setEmployerName(saved.employerName);
        if (typeof saved.monthlyWage === "number" && saved.monthlyWage > 0)
          setMonthlyWage(saved.monthlyWage);
        setNationality(
          resolveNationality(saved as { nationality?: string; language?: string }),
        );
        if (typeof saved.nhiCopayEnabled === "boolean")
          setNhiEnabled(saved.nhiCopayEnabled);
      }
    } catch {
      // 用預設值
    }
    hydrated.current = true;
  }, []);

  const sundays = useMemo(() => {
    const match = /^(\d{4})-(\d{2})$/.exec(month);
    if (!match) return [];
    return sundaysOfMonth(Number(match[1]), Number(match[2]));
  }, [month]);

  const settlementInput = {
    monthlyWage,
    finalMonthWorkedDays: finalWorkedDays,
    restDaysWorked,
    annualLeaveCashDays: annualLeaveDays,
    bonusAmount,
    nhiCopayEnabled: nhiEnabled,
    roomBoardFee: 0,
  };
  const settlement = useMemo(
    () => computeSettlement(settlementInput),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [monthlyWage, finalWorkedDays, restDaysWorked, annualLeaveDays, bonusAmount, nhiEnabled],
  );
  const annual = useMemo(
    () =>
      computeAnnualRecord({
        year,
        monthlyWage,
        restDaysPerMonth: restPerMonth,
        nhiCopayEnabled: nhiEnabled,
      }),
    [year, monthlyWage, restPerMonth, nhiEnabled],
  );

  const doc: EmployerDoc = useMemo(() => {
    if (kind === "rest-record") {
      return buildRestRecordDoc({
        input: {
          monthValue: month,
          sundays: sundays.map((day) => ({ day, worked: workedDays.has(day) })),
        },
        name,
        employerName,
        language,
        monthlyWage,
      });
    }
    if (kind === "settlement") {
      return buildSettlementDoc({
        input: settlementInput,
        result: settlement,
        name,
        employerName,
        language,
      });
    }
    return buildAnnualRecordDoc({
      input: { year, monthlyWage, restDaysPerMonth: restPerMonth, nhiCopayEnabled: nhiEnabled },
      name,
      employerName,
      language,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind, month, sundays, workedDays, name, employerName, language, monthlyWage, settlement, year, restPerMonth, nhiEnabled, finalWorkedDays, restDaysWorked, annualLeaveDays, bonusAmount]);

  const filename =
    kind === "rest-record"
      ? `rest-record-${month}.pdf`
      : kind === "settlement"
        ? "settlement.pdf"
        : `annual-record-${year}.pdf`;

  const handlePdf = async () => {
    window.gtag?.("event", "payslip_generate", { action: "pdf", doc: kind });
    setPdfState("working");
    try {
      await downloadEmployerDocPdf(doc, language, filename);
      setPdfState("idle");
    } catch {
      setPdfState("failed");
      setTimeout(() => setPdfState("idle"), 4000);
    }
  };

  const parseMoney = (raw: string): number => {
    const n = Number(raw.replace(/[^\d]/g, ""));
    return Number.isFinite(n) ? n : 0;
  };

  return (
    <div className="grid lg:grid-cols-2 gap-10 items-start">
      <div className="print:hidden">
        <section aria-label="基本資料">
          <h2 className="text-[18px] font-bold text-apple-gray-900 mb-4">1. 基本資料</h2>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="doc-wage" className={labelClass}>約定月薪（元）</label>
              <input id="doc-wage" type="number" inputMode="numeric" min={0} className={inputClass}
                value={monthlyWage || ""} placeholder="20000"
                onChange={(e) => setMonthlyWage(parseMoney(e.target.value))} />
            </div>
            {kind === "rest-record" && (
              <div>
                <label htmlFor="doc-month" className={labelClass}>紀錄月份</label>
                <input id="doc-month" type="month" className={inputClass} value={month}
                  suppressHydrationWarning onChange={(e) => { setMonth(e.target.value); setWorkedDays(new Set()); }} />
              </div>
            )}
            {kind === "annual-record" && (
              <div>
                <label htmlFor="doc-year" className={labelClass}>年度</label>
                <input id="doc-year" type="number" inputMode="numeric" className={inputClass}
                  value={year} onChange={(e) => setYear(parseMoney(e.target.value) || year)} />
              </div>
            )}
          </div>
          <div className="grid grid-cols-2 gap-3 mt-4">
            <div>
              <label htmlFor="doc-name" className={labelClass}>看護姓名（選填）</label>
              <input id="doc-name" type="text" className={inputClass} value={name}
                placeholder="例：Sari" onChange={(e) => setName(e.target.value)} />
            </div>
            <div>
              <label htmlFor="doc-employer" className={labelClass}>雇主名稱（選填）</label>
              <input id="doc-employer" type="text" className={inputClass} value={employerName}
                placeholder="例：陳小明" onChange={(e) => setEmployerName(e.target.value)} />
            </div>
          </div>
          <div className="mt-4">
            <span className={labelClass}>看護國籍（文件自動中文＋母語）</span>
            <div className="grid grid-cols-3 gap-2" role="group" aria-label="看護國籍">
              {NATIONALITIES.map((l) => (
                <button key={l.value} type="button" aria-pressed={nationality === l.value}
                  onClick={() => setNationality(l.value)}
                  className={`min-h-[48px] rounded-md border text-[15px] font-semibold transition-colors ${
                    nationality === l.value
                      ? "bg-teal-700 border-teal-700 text-white"
                      : "bg-white border-apple-gray-300 text-apple-gray-700 active:bg-teal-50"
                  }`}>
                  {l.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        {kind === "rest-record" && (
          <section aria-label="休假勾選" className="mt-10">
            <h2 className="text-[18px] font-bold text-apple-gray-900 mb-1">2. 這個月星期日休了沒</h2>
            <p className="text-[14px] text-apple-gray-500 mb-2">
              點一下切換。未休的那天要給加班費（月薪÷30），金額自動算在紀錄表上。
            </p>
            {sundays.map((day) => {
              const worked = workedDays.has(day);
              return (
                <button key={day} type="button" aria-pressed={worked}
                  onClick={() =>
                    setWorkedDays((prev) => {
                      const next = new Set(prev);
                      if (next.has(day)) next.delete(day);
                      else next.add(day);
                      return next;
                    })
                  }
                  className="w-full flex items-center justify-between gap-3 min-h-[56px] border-b border-hairline text-left">
                  <span className="text-[16px] font-medium text-apple-gray-900">
                    {Number(month.split("-")[1])} 月 {day} 日（星期日）
                  </span>
                  <span className={`text-[15px] font-bold ${worked ? "text-red-700" : "text-teal-700"}`}>
                    {worked ? "未休（出勤）" : "已休"}
                  </span>
                </button>
              );
            })}
          </section>
        )}

        {kind === "settlement" && (
          <section aria-label="結算項目" className="mt-10">
            <h2 className="text-[18px] font-bold text-apple-gray-900 mb-1">2. 結算項目</h2>
            <Stepper label="最後一個月工作天數" hint="做滿整月填 30；月中離職填實際天數，依月薪÷30 比例算。"
              value={finalWorkedDays} min={0} max={31} onChange={setFinalWorkedDays} />
            <Stepper label="休假未休天數" hint="還沒結清的未休假，一天月薪÷30。"
              value={restDaysWorked} min={0} max={31} onChange={setRestDaysWorked} />
            <Stepper label="特休未休折現天數" hint="特休沒休完換成錢，沒有就 0。"
              value={annualLeaveDays} min={0} max={31} onChange={setAnnualLeaveDays} />
            <div className="mt-4">
              <label htmlFor="doc-bonus" className={labelClass}>獎金/其他加項（元）</label>
              <input id="doc-bonus" type="number" inputMode="numeric" min={0} className={inputClass}
                value={bonusAmount || ""} placeholder="0"
                onChange={(e) => setBonusAmount(parseMoney(e.target.value))} />
            </div>
            <button type="button" role="switch" aria-checked={nhiEnabled}
              onClick={() => setNhiEnabled(!nhiEnabled)}
              className="w-full flex items-center justify-between gap-3 py-3 mt-2 text-left min-h-[44px]">
              <span className="text-[15px] font-medium text-apple-gray-900">扣健保自付 $458</span>
              <span aria-hidden="true" className={`relative w-12 h-7 shrink-0 rounded-full transition-colors ${nhiEnabled ? "bg-teal-600" : "bg-apple-gray-300"}`}>
                <span className={`absolute top-0.5 w-6 h-6 rounded-full bg-white shadow transition-all ${nhiEnabled ? "left-[22px]" : "left-0.5"}`} />
              </span>
            </button>
          </section>
        )}

        {kind === "annual-record" && (
          <section aria-label="每月未休天數" className="mt-10">
            <h2 className="text-[18px] font-bold text-apple-gray-900 mb-1">2. 每月休假未休天數</h2>
            <p className="text-[14px] text-apple-gray-500 mb-2">
              預設每月 4 天（整月沒休）。哪個月有休就改小，實領自動重算。
            </p>
            <div className="grid grid-cols-3 gap-3">
              {restPerMonth.map((v, i) => (
                <div key={i}>
                  <label htmlFor={`doc-m-${i}`} className={labelClass}>{i + 1} 月未休</label>
                  <input id={`doc-m-${i}`} type="number" inputMode="numeric" min={0} max={6}
                    className={inputClass} value={v}
                    onChange={(e) => {
                      const n = Math.min(6, Math.max(0, parseMoney(e.target.value)));
                      setRestPerMonth((prev) => prev.map((x, xi) => (xi === i ? n : x)));
                    }} />
                </div>
              ))}
            </div>
            <button type="button" role="switch" aria-checked={nhiEnabled}
              onClick={() => setNhiEnabled(!nhiEnabled)}
              className="w-full flex items-center justify-between gap-3 py-3 mt-2 text-left min-h-[44px]">
              <span className="text-[15px] font-medium text-apple-gray-900">每月扣健保自付 $458</span>
              <span aria-hidden="true" className={`relative w-12 h-7 shrink-0 rounded-full transition-colors ${nhiEnabled ? "bg-teal-600" : "bg-apple-gray-300"}`}>
                <span className={`absolute top-0.5 w-6 h-6 rounded-full bg-white shadow transition-all ${nhiEnabled ? "left-[22px]" : "left-0.5"}`} />
              </span>
            </button>
          </section>
        )}
      </div>

      {/* ===== 預覽 ===== */}
      <div className="lg:sticky lg:top-24">
        <section aria-label="文件預覽" className="border border-apple-gray-200 rounded-md px-5 py-6 bg-white">
          <h2 className="text-[20px] font-bold text-center text-apple-gray-900">
            {doc.titleZh}
            <span className="block text-[14px] font-normal text-apple-gray-500 mt-0.5">{doc.titleForeign}</span>
          </h2>
          {doc.meta && (
            <p className="text-[13px] text-center text-apple-gray-500 mt-2">{doc.meta}</p>
          )}
          <dl className="mt-4">
            {doc.rows.map((r, i) => (
              <div key={i} className="flex items-baseline justify-between gap-3 py-2.5 border-b border-hairline">
                <dt className="min-w-0">
                  <span className={`block text-[15px] ${r.bold ? "font-bold" : "font-medium"} text-apple-gray-900`}>{r.zh}</span>
                  <span className="block text-[12px] text-apple-gray-500">{r.foreign}</span>
                </dt>
                <dd className={`shrink-0 tabular-nums ${r.bold ? "font-bold" : "font-semibold"} text-apple-gray-900`}>{r.value}</dd>
              </div>
            ))}
          </dl>
          {doc.totalValue && (
            <div className="flex items-baseline justify-between gap-3 pt-4">
              <span className="text-[16px] font-bold text-apple-gray-900">
                {doc.totalLabelZh}
                <span className="block text-[12px] font-normal text-apple-gray-500">{doc.totalLabelForeign}</span>
              </span>
              <span className="text-[36px] leading-none font-bold text-teal-700 tabular-nums">{doc.totalValue}</span>
            </div>
          )}
          <p className="text-[12px] text-apple-gray-500 mt-4 leading-relaxed">
            {doc.noteZh} {doc.noteForeign}
          </p>
        </section>
        <button type="button" onClick={handlePdf} disabled={pdfState === "working"}
          className="w-full min-h-[56px] mt-4 rounded-md bg-teal-700 hover:bg-teal-800 text-white text-[17px] font-bold disabled:opacity-60">
          {pdfState === "working" ? "產生中…" : pdfState === "failed" ? "產生失敗，再點一次" : "下載 PDF"}
        </button>
        <p className="text-[13px] text-apple-gray-500 mt-3 leading-relaxed">
          免費・免註冊，資料只在你的手機產生、不上傳。
          {kind === "annual-record" && ` 年度實領合計 ${money(annual.annualNetTotal)}。`}
          {kind === "settlement" && ` 結算實領 ${money(settlement.netPay)}，簽收後就結清了。`}
        </p>
        <Link href="/tools/caregiver-payslip"
          className="inline-flex items-center min-h-[44px] text-[15px] font-semibold text-teal-700 underline underline-offset-4 mt-1">
          ← 回薪資單產生器
        </Link>
      </div>
    </div>
  );
}
