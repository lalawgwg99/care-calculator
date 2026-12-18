/**
 * 外籍看護薪資單計算測試
 * 法規數字：月薪下限 20,000、加班費月薪÷30（667/日）、健保自付 458、
 * 雇主健保 1,428、就業安定費 2,000、職災約 56。
 */

import {
  computePayslip,
  computeEmployerCost,
  countSundays,
  formatMonthLabel,
  buildPayslipText,
  WORKER_NHI_MONTHLY_COPAY,
  type PayslipInput,
} from "@/lib/caregiverPayslip";

const BASE: PayslipInput = {
  monthlyWage: 20000,
  restDaysWorked: 0,
  annualLeaveCashDays: 0,
  bonusAmount: 0,
  bonusLabel: "",
  nhiCopayEnabled: true,
  agencyFee: 0,
  otherDeductionAmount: 0,
  otherDeductionLabel: "",
};

describe("computePayslip", () => {
  test("範例驗算：月薪 20000、未休 4 天、健保開、仲介 0 → 實領 22210", () => {
    const r = computePayslip({ ...BASE, restDaysWorked: 4 });
    expect(r.overtimeDaily).toBe(667);
    expect(r.overtimePay).toBe(2668);
    expect(r.grossPay).toBe(22668);
    expect(r.totalDeductions).toBe(458);
    expect(r.netPay).toBe(20000 + 2668 - 458);
    expect(r.netPay).toBe(22210);
  });

  test("整月休滿：只有基本薪資扣健保", () => {
    const r = computePayslip(BASE);
    expect(r.earnings).toHaveLength(1);
    expect(r.netPay).toBe(20000 - WORKER_NHI_MONTHLY_COPAY);
  });

  test("健保關閉不扣款", () => {
    const r = computePayslip({ ...BASE, nhiCopayEnabled: false });
    expect(r.deductions).toHaveLength(0);
    expect(r.netPay).toBe(20000);
  });

  test("特休折現與加班費同單價（月薪÷30）", () => {
    const r = computePayslip({ ...BASE, annualLeaveCashDays: 7 });
    expect(r.annualLeavePay).toBe(667 * 7);
    expect(r.netPay).toBe(20000 + 4669 - 458);
  });

  test("獎金與其他扣款自訂名稱，金額進合計", () => {
    const r = computePayslip({
      ...BASE,
      bonusAmount: 1000,
      bonusLabel: "年終獎金",
      agencyFee: 1800,
      otherDeductionAmount: 300,
      otherDeductionLabel: "預支",
    });
    expect(r.grossPay).toBe(21000);
    expect(r.totalDeductions).toBe(458 + 1800 + 300);
    expect(r.netPay).toBe(21000 - 2558);
    expect(r.earnings.some((l) => l.labelZh === "年終獎金")).toBe(true);
    expect(r.deductions.some((l) => l.labelZh === "預支")).toBe(true);
  });

  test("月薪高於下限：加班費跟著月薪走", () => {
    const r = computePayslip({ ...BASE, monthlyWage: 24000, restDaysWorked: 4 });
    expect(r.overtimeDaily).toBe(800);
    expect(r.netPay).toBe(24000 + 3200 - 458);
  });

  test("負數與 NaN 輸入歸零，不產生負薪資單", () => {
    const r = computePayslip({
      ...BASE,
      monthlyWage: -5000,
      restDaysWorked: Number.NaN,
      bonusAmount: -100,
      agencyFee: -1800,
    });
    expect(r.grossPay).toBe(0);
    expect(r.netPay).toBe(-458);
  });

  test("雙語標籤依語言切換", () => {
    const id = computePayslip({ ...BASE, restDaysWorked: 1 }, "id");
    expect(id.earnings[0].labelForeign).toBe("Gaji pokok");
    expect(id.earnings[1].labelForeign).toBe("Uang lembur");
    expect(id.deductions[0].labelForeign).toBe("Iuran asuransi kesehatan");

    const vi = computePayslip({ ...BASE, agencyFee: 1500 }, "vi");
    expect(vi.earnings[0].labelForeign).toBe("Lương cơ bản");
    expect(
      vi.deductions.some((l) => l.labelForeign === "Phí dịch vụ môi giới"),
    ).toBe(true);

    const en = computePayslip(BASE, "en");
    expect(en.earnings[0].labelForeign).toBe("Basic salary");
    expect(en.deductions[0].labelForeign).toBe("Health insurance");
  });
});

describe("computeEmployerCost", () => {
  test("一般雇主：實領＋就安費 2000＋健保 1428＋職災 56", () => {
    const c = computeEmployerCost(22210, { stabilityFeeExempt: false });
    expect(c.employmentStabilityFee).toBe(2000);
    expect(c.employerNhi).toBe(1428);
    expect(c.occupationalInsurance).toBe(56);
    expect(c.total).toBe(22210 + 2000 + 1428 + 56);
  });

  test("低收/中低收免就安費", () => {
    const c = computeEmployerCost(22210, { stabilityFeeExempt: true });
    expect(c.employmentStabilityFee).toBe(0);
    expect(c.total).toBe(22210 + 1428 + 56);
  });
});

describe("countSundays / formatMonthLabel", () => {
  test("2026 年 12 月有 4 個星期日（6、13、20、27）", () => {
    expect(countSundays(2026, 12)).toBe(4);
  });

  test("2026 年 11 月有 5 個星期日（1、8、15、22、29）", () => {
    expect(countSundays(2026, 11)).toBe(5);
  });

  test("月份標籤", () => {
    expect(formatMonthLabel("2026-12")).toBe("2026 年 12 月");
    expect(formatMonthLabel("bad")).toBe("bad");
  });
});

describe("buildPayslipText", () => {
  test("文字版含雙語項目與實領", () => {
    const result = computePayslip({ ...BASE, restDaysWorked: 4 }, "id");
    const text = buildPayslipText({
      monthValue: "2026-12",
      name: "Sari",
      language: "id",
      result,
    });
    expect(text).toContain("2026 年 12 月");
    expect(text).toContain("Sari");
    expect(text).toContain("Gaji pokok");
    expect(text).toContain("Jumlah diterima：$22,210");
  });

  test("沒填姓名不出現姓名列", () => {
    const result = computePayslip(BASE, "en");
    const text = buildPayslipText({
      monthValue: "2026-12",
      name: "  ",
      language: "en",
      result,
    });
    expect(text).not.toContain("Name");
    expect(text).toContain("Net pay：$19,542");
  });
});
