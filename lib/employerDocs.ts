/**
 * 雇主文件包：休假紀錄表、期滿／離職結算單、12 個月年度薪資紀錄。
 * 共用薪資單設定（月薪、國籍語言、姓名、雇主）與五語標籤，
 * 計算沿用 caregiverPayslip（月薪÷30、健保自付 458），不另寫算法。
 */

import {
  PAYSLIP_LABELS,
  WORKER_NHI_MONTHLY_COPAY,
  type PayslipLanguage,
} from "@/lib/caregiverPayslip";
import { caregiverOvertimeDailyWage } from "@/lib/policyData";

export type EmployerDocKind = "rest-record" | "settlement" | "annual-record";

type Label = { zh: string; id: string; vi: string; tl: string; th: string; en: string };

export const DOC_LABELS: Record<string, Label> = {
  restRecordTitle: {
    zh: "休假紀錄表",
    id: "Catatan hari libur",
    vi: "Bảng ghi ngày nghỉ",
    tl: "Talaan ng araw ng pahinga",
    th: "บันทึกวันหยุด",
    en: "Rest day record",
  },
  settlementTitle: {
    zh: "期滿／離職結算單",
    id: "Perincian penyelesaian akhir kontrak",
    vi: "Bảng quyết toán khi hết hạn hợp đồng",
    tl: "Detalye ng huling sahod",
    th: "ใบสรุปเงินเดือนงวดสุดท้าย",
    en: "Final settlement statement",
  },
  annualTitle: {
    zh: "年度薪資紀錄",
    id: "Catatan gaji tahunan",
    vi: "Bảng lương cả năm",
    tl: "Talaan ng sahod sa isang taon",
    th: "บันทึกเงินเดือนประจำปี",
    en: "Annual salary record",
  },
  restDay: {
    zh: "休假日",
    id: "Hari libur",
    vi: "Ngày nghỉ",
    tl: "Araw ng pahinga",
    th: "วันหยุด",
    en: "Rest day",
  },
  worked: {
    zh: "未休（出勤）",
    id: "Tidak libur (bekerja)",
    vi: "Không nghỉ (đi làm)",
    tl: "Hindi nagpahinga (nagtrabaho)",
    th: "ไม่ได้หยุด (ทำงาน)",
    en: "Worked (no rest)",
  },
  rested: {
    zh: "已休",
    id: "Libur",
    vi: "Đã nghỉ",
    tl: "Nagpahinga",
    th: "หยุดแล้ว",
    en: "Rested",
  },
  finalMonthSalary: {
    zh: "最後一個月薪資",
    id: "Gaji bulan terakhir",
    vi: "Lương tháng cuối",
    tl: "Sahod sa huling buwan",
    th: "เงินเดือนเดือนสุดท้าย",
    en: "Final month salary",
  },
  workedDaysNote: {
    zh: "工作天數比例",
    id: "Proporsi hari kerja",
    vi: "Tỷ lệ ngày làm việc",
    tl: "Bahagi ng araw ng trabaho",
    th: "สัดส่วนวันทำงาน",
    en: "Worked days proportion",
  },
  year: {
    zh: "年度",
    id: "Tahun",
    vi: "Năm",
    tl: "Taon",
    th: "ปี",
    en: "Year",
  },
  monthCol: {
    zh: "月份",
    id: "Bulan",
    vi: "Tháng",
    tl: "Buwan",
    th: "เดือน",
    en: "Month",
  },
  annualTotal: {
    zh: "年度實領合計",
    id: "Total diterima setahun",
    vi: "Tổng thực nhận cả năm",
    tl: "Kabuuang natanggap sa isang taon",
    th: "รวมเงินที่ได้รับทั้งปี",
    en: "Annual net total",
  },
  confirmNote: {
    zh: "以上紀錄經雙方確認無誤。",
    id: "Catatan di atas telah dikonfirmasi oleh kedua pihak.",
    vi: "Bản ghi trên đã được hai bên xác nhận.",
    tl: "Ang talaang ito ay kinumpirma ng magkabilang panig.",
    th: "บันทึกข้างต้นได้รับการยืนยันจากทั้งสองฝ่าย",
    en: "The above record is confirmed by both parties.",
  },
};

export interface DocRow {
  zh: string;
  foreign: string;
  value: string;
  bold?: boolean;
}

export interface EmployerDoc {
  kind: EmployerDocKind;
  titleZh: string;
  titleForeign: string;
  meta: string;
  rows: DocRow[];
  /** 大字合計（沒有則 null，如休假紀錄） */
  totalLabelZh: string;
  totalLabelForeign: string;
  totalValue: string | null;
  noteZh: string;
  noteForeign: string;
}

const money = (n: number) => `$${n.toLocaleString()}`;

function row(
  labels: Record<string, Label>,
  key: string,
  lang: PayslipLanguage,
  value: string,
  bold = false,
): DocRow {
  return { zh: labels[key].zh, foreign: labels[key][lang], value, bold };
}

/* ===== 休假紀錄表 ===== */

export interface RestRecordInput {
  monthValue: string; // "2026-12"
  /** 該月每個星期日的日期（1–31）與是否未休 */
  sundays: { day: number; worked: boolean }[];
}

/** 某月所有星期日日期 */
export function sundaysOfMonth(year: number, month: number): number[] {
  const daysInMonth = new Date(year, month, 0).getDate();
  const out: number[] = [];
  for (let d = 1; d <= daysInMonth; d++) {
    if (new Date(year, month - 1, d).getDay() === 0) out.push(d);
  }
  return out;
}

export function buildRestRecordDoc(args: {
  input: RestRecordInput;
  name: string;
  employerName: string;
  language: PayslipLanguage;
  monthlyWage: number;
}): EmployerDoc {
  const lang = args.language;
  const daily = caregiverOvertimeDailyWage(args.monthlyWage);
  const workedCount = args.input.sundays.filter((s) => s.worked).length;
  const [, m] = args.input.monthValue.split("-").map(Number);
  const rows: DocRow[] = args.input.sundays.map((s) => ({
    zh: `${m} 月 ${s.day} 日（星期日）`,
    foreign: DOC_LABELS.restDay[lang],
    value: s.worked
      ? `${DOC_LABELS.worked.zh} ${DOC_LABELS.worked[lang]}`
      : `${DOC_LABELS.rested.zh} ${DOC_LABELS.rested[lang]}`,
  }));
  rows.push(
    row(PAYSLIP_LABELS, "overtime", lang, `${money(daily)} × ${workedCount} = ${money(daily * workedCount)}`, true),
  );
  return {
    kind: "rest-record",
    titleZh: DOC_LABELS.restRecordTitle.zh,
    titleForeign: DOC_LABELS.restRecordTitle[lang],
    meta: metaLine(args.name, args.employerName, lang),
    rows,
    totalLabelZh: "",
    totalLabelForeign: "",
    totalValue: null,
    noteZh: DOC_LABELS.confirmNote.zh,
    noteForeign: DOC_LABELS.confirmNote[lang],
  };
}

/* ===== 期滿／離職結算單 ===== */

export interface SettlementInput {
  monthlyWage: number;
  /** 最後一個月實際工作天數（整月填 30） */
  finalMonthWorkedDays: number;
  restDaysWorked: number;
  annualLeaveCashDays: number;
  bonusAmount: number;
  nhiCopayEnabled: boolean;
  roomBoardFee: number;
}

export interface SettlementResult {
  dailyWage: number;
  finalMonthSalary: number;
  overtimePay: number;
  annualLeavePay: number;
  grossPay: number;
  totalDeductions: number;
  netPay: number;
}

export function computeSettlement(input: SettlementInput): SettlementResult {
  const wage = Math.max(0, Math.round(input.monthlyWage) || 0);
  const dailyWage = caregiverOvertimeDailyWage(wage);
  const workedDays = Math.min(31, Math.max(0, Math.round(input.finalMonthWorkedDays) || 0));
  // 整月（30 天以上）給全月薪；未滿月依月薪÷30×天數
  const finalMonthSalary = workedDays >= 30 ? wage : dailyWage * workedDays;
  const overtimePay = dailyWage * Math.min(31, Math.max(0, Math.round(input.restDaysWorked) || 0));
  const annualLeavePay =
    dailyWage * Math.min(31, Math.max(0, Math.round(input.annualLeaveCashDays) || 0));
  const bonus = Math.max(0, Math.round(input.bonusAmount) || 0);
  const grossPay = finalMonthSalary + overtimePay + annualLeavePay + bonus;
  const totalDeductions =
    (input.nhiCopayEnabled ? WORKER_NHI_MONTHLY_COPAY : 0) +
    Math.max(0, Math.round(input.roomBoardFee) || 0);
  return {
    dailyWage,
    finalMonthSalary,
    overtimePay,
    annualLeavePay,
    grossPay,
    totalDeductions,
    netPay: grossPay - totalDeductions,
  };
}

export function buildSettlementDoc(args: {
  input: SettlementInput;
  result: SettlementResult;
  name: string;
  employerName: string;
  language: PayslipLanguage;
}): EmployerDoc {
  const lang = args.language;
  const { input, result } = args;
  const rows: DocRow[] = [
    {
      zh: DOC_LABELS.finalMonthSalary.zh,
      foreign: `${DOC_LABELS.finalMonthSalary[lang]}（${DOC_LABELS.workedDaysNote.zh} ${input.finalMonthWorkedDays}/30）`,
      value: money(result.finalMonthSalary),
    },
  ];
  if (input.restDaysWorked > 0)
    rows.push(row(PAYSLIP_LABELS, "overtime", lang, `${money(result.dailyWage)} × ${input.restDaysWorked} = ${money(result.overtimePay)}`));
  if (input.annualLeaveCashDays > 0)
    rows.push(row(PAYSLIP_LABELS, "annualLeave", lang, `${money(result.dailyWage)} × ${input.annualLeaveCashDays} = ${money(result.annualLeavePay)}`));
  if (input.bonusAmount > 0)
    rows.push(row(PAYSLIP_LABELS, "bonus", lang, money(input.bonusAmount)));
  rows.push(row(PAYSLIP_LABELS, "grossPay", lang, money(result.grossPay), true));
  if (input.nhiCopayEnabled)
    rows.push(row(PAYSLIP_LABELS, "nhi", lang, `−${money(WORKER_NHI_MONTHLY_COPAY)}`));
  if (input.roomBoardFee > 0)
    rows.push(row(PAYSLIP_LABELS, "roomBoard", lang, `−${money(input.roomBoardFee)}`));
  return {
    kind: "settlement",
    titleZh: DOC_LABELS.settlementTitle.zh,
    titleForeign: DOC_LABELS.settlementTitle[lang],
    meta: metaLine(args.name, args.employerName, lang),
    rows,
    totalLabelZh: PAYSLIP_LABELS.netPay.zh,
    totalLabelForeign: PAYSLIP_LABELS.netPay[lang],
    totalValue: money(result.netPay),
    noteZh: PAYSLIP_LABELS.retentionNote.zh,
    noteForeign: PAYSLIP_LABELS.retentionNote[lang],
  };
}

/* ===== 12 個月年度薪資紀錄 ===== */

export interface AnnualRecordInput {
  year: number;
  monthlyWage: number;
  /** 每月休假未休天數，長度 12 */
  restDaysPerMonth: number[];
  nhiCopayEnabled: boolean;
}

export interface AnnualMonthRow {
  month: number;
  restDaysWorked: number;
  overtimePay: number;
  netPay: number;
}

export function computeAnnualRecord(input: AnnualRecordInput): {
  rows: AnnualMonthRow[];
  annualNetTotal: number;
  dailyWage: number;
} {
  const wage = Math.max(0, Math.round(input.monthlyWage) || 0);
  const dailyWage = caregiverOvertimeDailyWage(wage);
  const rows = Array.from({ length: 12 }, (_, i) => {
    const rest = Math.min(6, Math.max(0, Math.round(input.restDaysPerMonth[i] ?? 0) || 0));
    const overtimePay = dailyWage * rest;
    const netPay =
      wage + overtimePay - (input.nhiCopayEnabled ? WORKER_NHI_MONTHLY_COPAY : 0);
    return { month: i + 1, restDaysWorked: rest, overtimePay, netPay };
  });
  return {
    rows,
    annualNetTotal: rows.reduce((s, r) => s + r.netPay, 0),
    dailyWage,
  };
}

export function buildAnnualRecordDoc(args: {
  input: AnnualRecordInput;
  name: string;
  employerName: string;
  language: PayslipLanguage;
}): EmployerDoc {
  const lang = args.language;
  const { rows, annualNetTotal } = computeAnnualRecord(args.input);
  return {
    kind: "annual-record",
    titleZh: `${args.input.year} ${DOC_LABELS.annualTitle.zh}`,
    titleForeign: DOC_LABELS.annualTitle[lang],
    meta: metaLine(args.name, args.employerName, lang),
    rows: rows.map((r) => ({
      zh: `${r.month} 月`,
      foreign: `${DOC_LABELS.monthCol[lang]} ${r.month} · ${PAYSLIP_LABELS.overtime.zh} ${r.restDaysWorked} 天 ${money(r.overtimePay)}`,
      value: money(r.netPay),
    })),
    totalLabelZh: DOC_LABELS.annualTotal.zh,
    totalLabelForeign: DOC_LABELS.annualTotal[lang],
    totalValue: money(annualNetTotal),
    noteZh: PAYSLIP_LABELS.retentionNote.zh,
    noteForeign: PAYSLIP_LABELS.retentionNote[lang],
  };
}

function metaLine(name: string, employerName: string, lang: PayslipLanguage): string {
  const parts: string[] = [];
  if (name.trim())
    parts.push(`${PAYSLIP_LABELS.name.zh} ${PAYSLIP_LABELS.name[lang]}：${name.trim()}`);
  if (employerName.trim())
    parts.push(
      `${PAYSLIP_LABELS.employer.zh} ${PAYSLIP_LABELS.employer[lang]}：${employerName.trim()}`,
    );
  return parts.join("　|　");
}
