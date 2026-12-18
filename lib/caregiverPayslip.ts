/**
 * 外籍看護（家事移工）薪資單計算邏輯。
 *
 * 法規依據（2026-12-18 核實，數字不要自行更改）：
 * - 家事移工月薪下限 $20,000（2022-08-10 起，勞動力發展署）。
 * - 休假未休加班費 = 月薪 ÷ 30（月薪 $20,000 時 $667/日），
 *   沿用 policyData.caregiverOvertimeDailyWage。
 * - 移工健保自付 $458/月（115 年健保費負擔金額表 $29,500 級距，
 *   見 policyData FOREIGN_CAREGIVER_2026 註解，2026-10-12 雙重核實）。
 * - 雇主健保 $1,428、就業安定費 $2,000/月（低收/中低收免繳）、
 *   職災約 $56/月——雇主成本，不從移工薪資扣。
 * - 移工付仲介服務費上限：第 1 年每月 $1,800、第 2 年 $1,500、
 *   第 3 年起 $1,500（私立就業服務機構收費項目及金額標準）。
 *   本工具預設不扣，雇主自行填寫。
 * - 雇主須提供雙語薪資明細供移工簽收；薪資不得由仲介代領、
 *   不得無故扣減。
 */

import {
  FOREIGN_CAREGIVER_2026,
  FOREIGN_CAREGIVER_ESTIMATES,
  caregiverOvertimeDailyWage,
} from "@/lib/policyData";

/** 移工健保自付（每月，從薪資扣） */
export const WORKER_NHI_MONTHLY_COPAY = 458;

/** 移工付仲介服務費每月上限（依聘僱年資），僅供頁面提示 */
export const AGENCY_FEE_CAPS = {
  firstYear: 1800,
  secondYear: 1500,
  thirdYearOnward: 1500,
} as const;

export type PayslipLanguage = "id" | "vi" | "en";

export interface PayslipInput {
  /** 約定月薪 */
  monthlyWage: number;
  /** 休假未休天數（休假日出勤） */
  restDaysWorked: number;
  /** 特休未休折現天數 */
  annualLeaveCashDays: number;
  /** 獎金/其他加項金額 */
  bonusAmount: number;
  /** 獎金/其他加項名稱 */
  bonusLabel: string;
  /** 是否扣健保自付 $458 */
  nhiCopayEnabled: boolean;
  /** 仲介服務費（移工負擔，預設 0） */
  agencyFee: number;
  /** 其他扣款金額 */
  otherDeductionAmount: number;
  /** 其他扣款名稱 */
  otherDeductionLabel: string;
}

export interface PayslipLine {
  key: string;
  /** 中文項目名 */
  labelZh: string;
  /** 外文項目名（依選擇語言） */
  labelForeign: string;
  /** 補充說明（如「667 × 4 天」），沒有則空字串 */
  detail: string;
  amount: number;
}

export interface PayslipResult {
  /** 每日加班費（月薪 ÷ 30，四捨五入） */
  overtimeDaily: number;
  overtimePay: number;
  annualLeavePay: number;
  earnings: PayslipLine[];
  deductions: PayslipLine[];
  grossPay: number;
  totalDeductions: number;
  netPay: number;
}

/** 雙語項目名稱：中文固定，外文依移工母語三選一 */
export const PAYSLIP_LABELS: Record<
  string,
  { zh: string; id: string; vi: string; en: string }
> = {
  title: {
    zh: "薪資明細",
    id: "Rincian gaji",
    vi: "Bảng lương",
    en: "Payslip",
  },
  month: { zh: "薪資月份", id: "Bulan gaji", vi: "Tháng lương", en: "Pay month" },
  name: { zh: "姓名", id: "Nama", vi: "Họ tên", en: "Name" },
  basicSalary: {
    zh: "基本薪資",
    id: "Gaji pokok",
    vi: "Lương cơ bản",
    en: "Basic salary",
  },
  overtime: {
    zh: "加班費（休假未休）",
    id: "Uang lembur",
    vi: "Tiền tăng ca",
    en: "Overtime pay",
  },
  annualLeave: {
    zh: "特休未休折現",
    id: "Uang cuti tahunan",
    vi: "Tiền phép năm chưa nghỉ",
    en: "Unused annual leave pay",
  },
  bonus: { zh: "獎金/其他加項", id: "Bonus/lainnya", vi: "Thưởng/khác", en: "Bonus/other" },
  nhi: {
    zh: "健保自付",
    id: "Iuran asuransi kesehatan",
    vi: "Phí bảo hiểm y tế",
    en: "Health insurance",
  },
  agencyFee: {
    zh: "仲介服務費",
    id: "Biaya layanan agensi",
    vi: "Phí dịch vụ môi giới",
    en: "Agency service fee",
  },
  otherDeduction: {
    zh: "其他扣款",
    id: "Potongan lainnya",
    vi: "Khấu trừ khác",
    en: "Other deduction",
  },
  grossPay: {
    zh: "應領合計",
    id: "Total penghasilan",
    vi: "Tổng thu nhập",
    en: "Gross pay",
  },
  totalDeductions: {
    zh: "扣款合計",
    id: "Total potongan",
    vi: "Tổng khấu trừ",
    en: "Total deductions",
  },
  netPay: {
    zh: "實領金額",
    id: "Jumlah diterima",
    vi: "Số tiền thực nhận",
    en: "Net pay",
  },
  signature: {
    zh: "簽收",
    id: "Tanda tangan",
    vi: "Chữ ký",
    en: "Signature",
  },
  date: { zh: "日期", id: "Tanggal", vi: "Ngày", en: "Date" },
};

function clampNonNegative(value: number): number {
  if (!Number.isFinite(value) || value < 0) return 0;
  return Math.round(value);
}

function clampDays(value: number, max: number): number {
  if (!Number.isFinite(value) || value < 0) return 0;
  return Math.min(max, Math.round(value));
}

export function computePayslip(
  input: PayslipInput,
  language: PayslipLanguage = "id",
): PayslipResult {
  const monthlyWage = clampNonNegative(input.monthlyWage);
  const restDaysWorked = clampDays(input.restDaysWorked, 31);
  const annualLeaveCashDays = clampDays(input.annualLeaveCashDays, 31);
  const bonusAmount = clampNonNegative(input.bonusAmount);
  const agencyFee = clampNonNegative(input.agencyFee);
  const otherDeductionAmount = clampNonNegative(input.otherDeductionAmount);

  const overtimeDaily = caregiverOvertimeDailyWage(monthlyWage);
  const overtimePay = overtimeDaily * restDaysWorked;
  const annualLeavePay = overtimeDaily * annualLeaveCashDays;

  const line = (
    key: string,
    amount: number,
    detail = "",
    customZh?: string,
  ): PayslipLine => ({
    key,
    labelZh: customZh?.trim() ? customZh.trim() : PAYSLIP_LABELS[key].zh,
    labelForeign: PAYSLIP_LABELS[key][language],
    detail,
    amount,
  });

  const earnings: PayslipLine[] = [line("basicSalary", monthlyWage)];
  if (restDaysWorked > 0) {
    earnings.push(
      line("overtime", overtimePay, `$${overtimeDaily.toLocaleString()} × ${restDaysWorked} 天`),
    );
  }
  if (annualLeaveCashDays > 0) {
    earnings.push(
      line(
        "annualLeave",
        annualLeavePay,
        `$${overtimeDaily.toLocaleString()} × ${annualLeaveCashDays} 天`,
      ),
    );
  }
  if (bonusAmount > 0) {
    earnings.push(line("bonus", bonusAmount, "", input.bonusLabel));
  }

  const deductions: PayslipLine[] = [];
  if (input.nhiCopayEnabled) {
    deductions.push(line("nhi", WORKER_NHI_MONTHLY_COPAY));
  }
  if (agencyFee > 0) {
    deductions.push(line("agencyFee", agencyFee));
  }
  if (otherDeductionAmount > 0) {
    deductions.push(
      line("otherDeduction", otherDeductionAmount, "", input.otherDeductionLabel),
    );
  }

  const grossPay = earnings.reduce((sum, l) => sum + l.amount, 0);
  const totalDeductions = deductions.reduce((sum, l) => sum + l.amount, 0);

  return {
    overtimeDaily,
    overtimePay,
    annualLeavePay,
    earnings,
    deductions,
    grossPay,
    totalDeductions,
    netPay: grossPay - totalDeductions,
  };
}

export interface EmployerCost {
  netPay: number;
  employmentStabilityFee: number;
  employerNhi: number;
  occupationalInsurance: number;
  total: number;
}

/**
 * 雇主本月總支出（薪資單外摘要，不印給移工）。
 * 就業安定費低收/中低收免繳；健保與職災為估算，以繳費單為準。
 */
export function computeEmployerCost(
  netPay: number,
  options: { stabilityFeeExempt: boolean },
): EmployerCost {
  const employmentStabilityFee = options.stabilityFeeExempt
    ? 0
    : FOREIGN_CAREGIVER_2026.employmentStabilityFee;
  const employerNhi = FOREIGN_CAREGIVER_2026.employerNhiEstimate;
  const occupationalInsurance =
    FOREIGN_CAREGIVER_ESTIMATES.occupationalInsuranceMonthly;
  return {
    netPay,
    employmentStabilityFee,
    employerNhi,
    occupationalInsurance,
    total: netPay + employmentStabilityFee + employerNhi + occupationalInsurance,
  };
}

/** 某年某月有幾個星期日（month 為 1–12） */
export function countSundays(year: number, month: number): number {
  const daysInMonth = new Date(year, month, 0).getDate();
  let count = 0;
  for (let day = 1; day <= daysInMonth; day++) {
    if (new Date(year, month - 1, day).getDay() === 0) count++;
  }
  return count;
}

/** "2026-12" → "2026 年 12 月"；格式不對回傳原字串 */
export function formatMonthLabel(monthValue: string): string {
  const match = /^(\d{4})-(\d{2})$/.exec(monthValue);
  if (!match) return monthValue;
  return `${match[1]} 年 ${Number(match[2])} 月`;
}

/** 文字版明細（複製 / LINE 分享用），雙語並列 */
export function buildPayslipText(args: {
  monthValue: string;
  name: string;
  language: PayslipLanguage;
  result: PayslipResult;
}): string {
  const { monthValue, name, language, result } = args;
  const money = (n: number) => `$${n.toLocaleString()}`;
  const lines: string[] = [
    `${PAYSLIP_LABELS.title.zh} ${PAYSLIP_LABELS.title[language]}`,
    `${PAYSLIP_LABELS.month.zh} ${PAYSLIP_LABELS.month[language]}：${formatMonthLabel(monthValue)}`,
  ];
  if (name.trim()) {
    lines.push(`${PAYSLIP_LABELS.name.zh} ${PAYSLIP_LABELS.name[language]}：${name.trim()}`);
  }
  lines.push("—");
  for (const l of result.earnings) {
    lines.push(
      `${l.labelZh} ${l.labelForeign}${l.detail ? `（${l.detail}）` : ""}：${money(l.amount)}`,
    );
  }
  for (const l of result.deductions) {
    lines.push(`${l.labelZh} ${l.labelForeign}：-${money(l.amount)}`);
  }
  lines.push("—");
  lines.push(
    `${PAYSLIP_LABELS.netPay.zh} ${PAYSLIP_LABELS.netPay[language]}：${money(result.netPay)}`,
  );
  return lines.join("\n");
}
