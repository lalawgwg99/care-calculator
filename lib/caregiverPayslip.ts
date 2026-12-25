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
 * - 仲介服務費／貸款／體檢費等不得由雇主從薪資代扣（勞動力發展署明定，
 *   違者未全額給付工資罰 6–30 萬並廢止聘僱許可）；移工付仲介服務費上限
 *   第 1 年每月 $1,800、第 2 年 $1,700、第 3 年起 $1,500，由移工自行繳付。
 *   本工具不設代扣欄位，薪資只扣依法該扣的健保自付。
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
  secondYear: 1700,
  thirdYearOnward: 1500,
} as const;

export type PayslipLanguage = "id" | "vi" | "tl" | "th" | "en";

/** 看護國籍選項（介面選國籍，薪資單語言自動對應） */
export type CaregiverNationality = "id" | "vn" | "ph" | "th" | "other";

export const NATIONALITY_LANGUAGE: Record<CaregiverNationality, PayslipLanguage> = {
  id: "id", // 印尼 → 印尼文
  vn: "vi", // 越南 → 越南文
  ph: "tl", // 菲律賓 → 菲律賓文（Tagalog）
  th: "th", // 泰國 → 泰文
  other: "en", // 其他 → 英文
};

/**
 * 從儲存設定還原國籍：新版存 nationality，舊版只存 language（id/vi/en）。
 * 舊值對應回國籍選項，不讓使用者設定消失；無法辨識回印尼（最大宗）。
 */
export function resolveNationality(saved: {
  nationality?: string;
  language?: string;
}): CaregiverNationality {
  if (
    saved.nationality === "id" ||
    saved.nationality === "vn" ||
    saved.nationality === "ph" ||
    saved.nationality === "th" ||
    saved.nationality === "other"
  ) {
    return saved.nationality;
  }
  if (saved.language === "vi") return "vn";
  if (saved.language === "tl") return "ph";
  if (saved.language === "th") return "th";
  if (saved.language === "en") return "other";
  return "id";
}

/** 工資給付方式（第 66 條明細表法定欄位） */
export type PaymentMethod = "cash" | "bank";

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
  /**
   * 膳宿費（第 66 條應負擔項目之一），預設 0。
   * 家庭看護實務上不宜扣膳宿費，契約有約定才填。
   */
  roomBoardFee?: number;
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

/** 雙語項目名稱：中文固定，外文依國籍五選一（印尼/越南/菲律賓/泰文/英文）
 * 泰文比照勞動力發展署中泰對照範本用詞（健保列加註ประกันสุขภาพ求清楚）；
 * 菲律賓文無官方範本，用正式書面 Tagalog。 */
export const PAYSLIP_LABELS: Record<
  string,
  { zh: string; id: string; vi: string; tl: string; th: string; en: string }
> = {
  title: {
    zh: "薪資明細",
    id: "Rincian gaji",
    vi: "Bảng lương",
    tl: "Detalye ng Sahod",
    th: "รายละเอียดเงินเดือน",
    en: "Payslip",
  },
  month: {
    zh: "薪資月份",
    id: "Bulan gaji",
    vi: "Tháng lương",
    tl: "Buwan ng sahod",
    th: "เดือนที่จ่ายเงินเดือน",
    en: "Pay month",
  },
  name: {
    zh: "姓名",
    id: "Nama",
    vi: "Họ tên",
    tl: "Pangalan",
    th: "ชื่อ",
    en: "Name",
  },
  basicSalary: {
    zh: "基本薪資",
    id: "Gaji pokok",
    vi: "Lương cơ bản",
    tl: "Batayang sahod",
    th: "เงินเดือนพื้นฐาน",
    en: "Basic salary",
  },
  overtime: {
    zh: "加班費（休假未休）",
    id: "Uang lembur",
    vi: "Tiền tăng ca",
    tl: "Bayad sa overtime",
    th: "ค่าล่วงเวลา",
    en: "Overtime pay",
  },
  annualLeave: {
    zh: "特休未休折現",
    id: "Uang cuti tahunan",
    vi: "Tiền phép năm chưa nghỉ",
    tl: "Bayad sa hindi nagamit na taunang bakasyon",
    th: "ค่าวันลาพักร้อนที่ไม่ได้ใช้",
    en: "Unused annual leave pay",
  },
  bonus: {
    zh: "獎金/其他加項",
    id: "Bonus/lainnya",
    vi: "Thưởng/khác",
    tl: "Bonus/iba pa",
    th: "โบนัส/อื่น ๆ",
    en: "Bonus/other",
  },
  nhi: {
    zh: "健保自付",
    id: "Iuran asuransi kesehatan",
    vi: "Phí bảo hiểm y tế",
    tl: "Kontribusyon sa health insurance",
    th: "ค่าประกันสุขภาพ",
    en: "Health insurance",
  },
  grossPay: {
    zh: "應領合計",
    id: "Total penghasilan",
    vi: "Tổng thu nhập",
    tl: "Kabuuang kita",
    th: "รายได้รวม",
    en: "Gross pay",
  },
  totalDeductions: {
    zh: "扣款合計",
    id: "Total potongan",
    vi: "Tổng khấu trừ",
    tl: "Kabuuang bawas",
    th: "รายการหักรวม",
    en: "Total deductions",
  },
  netPay: {
    zh: "實領金額",
    id: "Jumlah diterima",
    vi: "Số tiền thực nhận",
    tl: "Netong sahod na natanggap",
    th: "เงินเดือนสุทธิที่ได้รับ",
    en: "Net pay",
  },
  roomBoard: {
    zh: "膳宿費",
    id: "Biaya makan & tempat tinggal",
    vi: "Tiền ăn ở",
    tl: "Bayad sa pagkain at tirahan",
    th: "ค่าอาหารและที่พัก",
    en: "Room & board",
  },
  paymentMethod: {
    zh: "工資給付方式",
    id: "Cara pembayaran gaji",
    vi: "Hình thức trả lương",
    tl: "Paraan ng pagbabayad ng sahod",
    th: "วิธีการจ่ายเงินเดือน",
    en: "Payment method",
  },
  cash: {
    zh: "現金",
    id: "Tunai",
    vi: "Tiền mặt",
    tl: "Cash",
    th: "เงินสด",
    en: "Cash",
  },
  bankTransfer: {
    zh: "匯款",
    id: "Transfer bank",
    vi: "Chuyển khoản",
    tl: "Paglilipat sa bangko",
    th: "โอนผ่านธนาคาร",
    en: "Bank transfer",
  },
  employer: {
    zh: "雇主名稱",
    id: "Nama majikan",
    vi: "Tên chủ sử dụng",
    tl: "Pangalan ng employer",
    th: "ชื่อนายจ้าง",
    en: "Employer",
  },
  retentionNote: {
    zh: "本明細表交移工收存，雇主自行保存五年。",
    id: "Rincian gaji ini diberikan kepada pekerja untuk disimpan; majikan menyimpan salinannya selama 5 tahun.",
    vi: "Bảng lương này giao cho người lao động lưu giữ; chủ sử dụng lưu một bản trong 5 năm.",
    tl: "Ang detalye ng sahod na ito ay ibinibigay sa manggagawa upang itago; magtatago ang employer ng kopya sa loob ng 5 taon.",
    th: "รายละเอียดเงินเดือนนี้มอบให้ลูกจ้างเก็บไว้ นายจ้างเก็บสำเนาไว้ 5 ปี",
    en: "This payslip is given to the worker to keep; the employer keeps a copy for 5 years.",
  },
  signature: {
    zh: "簽收",
    id: "Tanda tangan",
    vi: "Chữ ký",
    tl: "Lagda",
    th: "ลายเซ็น",
    en: "Signature",
  },
  date: {
    zh: "日期",
    id: "Tanggal",
    vi: "Ngày",
    tl: "Petsa",
    th: "วันที่",
    en: "Date",
  },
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
  const roomBoardFee = clampNonNegative(input.roomBoardFee ?? 0);
  if (roomBoardFee > 0) {
    deductions.push(line("roomBoard", roomBoardFee));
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
  /** 代扣的健保自付，雇主仍須隨健保繳款單繳出（458＋1,428＝1,886） */
  workerNhiCopay: number;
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
  options: { stabilityFeeExempt: boolean; workerNhiCopay?: number },
): EmployerCost {
  const workerNhiCopay = options.workerNhiCopay ?? WORKER_NHI_MONTHLY_COPAY;
  const employmentStabilityFee = options.stabilityFeeExempt
    ? 0
    : FOREIGN_CAREGIVER_2026.employmentStabilityFee;
  const employerNhi = FOREIGN_CAREGIVER_2026.employerNhiEstimate;
  const occupationalInsurance =
    FOREIGN_CAREGIVER_ESTIMATES.occupationalInsuranceMonthly;
  return {
    netPay,
    workerNhiCopay,
    employmentStabilityFee,
    employerNhi,
    occupationalInsurance,
    total:
      netPay + workerNhiCopay + employmentStabilityFee + employerNhi + occupationalInsurance,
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
  paymentMethod?: PaymentMethod;
  employerName?: string;
}): string {
  const { monthValue, name, language, result } = args;
  const paymentMethod = args.paymentMethod ?? "cash";
  const money = (n: number) => `$${n.toLocaleString()}`;
  const lines: string[] = [
    `${PAYSLIP_LABELS.title.zh} ${PAYSLIP_LABELS.title[language]}`,
    `${PAYSLIP_LABELS.month.zh} ${PAYSLIP_LABELS.month[language]}：${formatMonthLabel(monthValue)}`,
  ];
  if (name.trim()) {
    lines.push(`${PAYSLIP_LABELS.name.zh} ${PAYSLIP_LABELS.name[language]}：${name.trim()}`);
  }
  if (args.employerName?.trim()) {
    lines.push(
      `${PAYSLIP_LABELS.employer.zh} ${PAYSLIP_LABELS.employer[language]}：${args.employerName.trim()}`,
    );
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
  const methodKey = paymentMethod === "bank" ? "bankTransfer" : "cash";
  lines.push(
    `${PAYSLIP_LABELS.paymentMethod.zh} ${PAYSLIP_LABELS.paymentMethod[language]}：${PAYSLIP_LABELS[methodKey].zh} ${PAYSLIP_LABELS[methodKey][language]}`,
  );
  lines.push(
    `${PAYSLIP_LABELS.retentionNote.zh} ${PAYSLIP_LABELS.retentionNote[language]}`,
  );
  lines.push(`這個月實領 ${money(result.netPay)}，簽收後這個月就結清了。`);
  return lines.join("\n");
}
