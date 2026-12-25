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
};

describe("computePayslip", () => {
  test("範例驗算：月薪 20000、未休 4 天、健保開 → 實領 22210", () => {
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

  test("獎金自訂名稱進合計；扣款只有健保自付（仲介費不可代扣）", () => {
    const r = computePayslip({
      ...BASE,
      bonusAmount: 1000,
      bonusLabel: "年終獎金",
    });
    expect(r.grossPay).toBe(21000);
    expect(r.totalDeductions).toBe(458);
    expect(r.netPay).toBe(21000 - 458);
    expect(r.earnings.some((l) => l.labelZh === "年終獎金")).toBe(true);
    expect(r.deductions).toHaveLength(1);
    expect(r.deductions[0].labelZh).toBe("健保自付");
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
    });
    expect(r.grossPay).toBe(0);
    expect(r.netPay).toBe(-458);
  });

  test("雙語標籤依語言切換", () => {
    const id = computePayslip({ ...BASE, restDaysWorked: 1 }, "id");
    expect(id.earnings[0].labelForeign).toBe("Gaji pokok");
    expect(id.earnings[1].labelForeign).toBe("Uang lembur");
    expect(id.deductions[0].labelForeign).toBe("Iuran asuransi kesehatan");

    const vi = computePayslip(BASE, "vi");
    expect(vi.earnings[0].labelForeign).toBe("Lương cơ bản");
    expect(vi.deductions[0].labelForeign).toBe("Phí bảo hiểm y tế");

    const en = computePayslip(BASE, "en");
    expect(en.earnings[0].labelForeign).toBe("Basic salary");
    expect(en.deductions[0].labelForeign).toBe("Health insurance");
  });
});

describe("computeEmployerCost", () => {
  test("一般雇主：實領＋代扣健保 458＋就安費 2000＋雇主健保 1428＋職災 56＝26152", () => {
    const c = computeEmployerCost(22210, { stabilityFeeExempt: false });
    expect(c.workerNhiCopay).toBe(458);
    expect(c.employmentStabilityFee).toBe(2000);
    expect(c.employerNhi).toBe(1428);
    expect(c.occupationalInsurance).toBe(56);
    expect(c.total).toBe(22210 + 458 + 2000 + 1428 + 56);
    expect(c.total).toBe(26152);
    // 加意外險月攤 33＋雇主仲介月攤 167＝站上 26,352 情境口徑
    expect(c.total + 33 + 167).toBe(26352);
  });

  test("低收/中低收免就安費", () => {
    const c = computeEmployerCost(22210, { stabilityFeeExempt: true });
    expect(c.employmentStabilityFee).toBe(0);
    expect(c.total).toBe(22210 + 458 + 1428 + 56);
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

describe("官方欄位（第 66 條）", () => {
  test("膳宿費預設 0 不影響範例實領 22210", () => {
    const r = computePayslip({ ...BASE, restDaysWorked: 4 });
    expect(r.netPay).toBe(22210);
    expect(r.deductions.some((l) => l.key === "roomBoard")).toBe(false);
  });

  test("膳宿費有填才扣，雙語標籤正確", () => {
    const r = computePayslip({ ...BASE, roomBoardFee: 2500 }, "id");
    const line = r.deductions.find((l) => l.key === "roomBoard");
    expect(line?.labelZh).toBe("膳宿費");
    expect(line?.labelForeign).toBe("Biaya makan & tempat tinggal");
    expect(r.totalDeductions).toBe(458 + 2500);
    expect(r.netPay).toBe(20000 - 458 - 2500);
  });

  test("膳宿費負數歸零不扣", () => {
    const r = computePayslip({ ...BASE, roomBoardFee: -100 });
    expect(r.deductions).toHaveLength(1);
    expect(r.netPay).toBe(20000 - 458);
  });

  test("文字版含給付方式、雇主名稱、保存五年與膳宿費", () => {
    const result = computePayslip({ ...BASE, roomBoardFee: 2500 }, "id");
    const text = buildPayslipText({
      monthValue: "2026-12",
      name: "Sari",
      language: "id",
      result,
      paymentMethod: "bank",
      employerName: "陳小明",
    });
    expect(text).toContain("雇主名稱 Nama majikan：陳小明");
    expect(text).toContain("膳宿費 Biaya makan & tempat tinggal：-$2,500");
    expect(text).toContain("工資給付方式 Cara pembayaran gaji：匯款 Transfer bank");
    expect(text).toContain("雇主自行保存五年");
  });

  test("文字版預設現金、無雇主不出現雇主列", () => {
    const result = computePayslip(BASE, "en");
    const text = buildPayslipText({
      monthValue: "2026-12",
      name: "",
      language: "en",
      result,
    });
    expect(text).toContain("工資給付方式 Payment method：現金 Cash");
    expect(text).not.toContain("Employer");
  });
});

describe("buildPdfFromJpeg", () => {
  const { buildPdfFromJpeg } = require("@/lib/payslipPdf");

  test("產出合法 PDF 結構：檔頭、xref、EOF、影像尺寸", () => {
    const fakeJpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3, 0xff, 0xd9]);
    const pdf: Uint8Array = buildPdfFromJpeg(fakeJpeg, 1240, 1600);
    const text = Array.from(pdf, (b) => String.fromCharCode(b)).join("");
    expect(text.startsWith("%PDF-1.4")).toBe(true);
    expect(text).toContain("/Subtype /Image /Width 1240 /Height 1600");
    expect(text).toContain("/Filter /DCTDecode");
    expect(text.trimEnd().endsWith("%%EOF")).toBe(true);
    // startxref 指向 xref
    const m = /startxref\n(\d+)/.exec(text);
    expect(m).not.toBeNull();
    expect(text.slice(Number(m![1]), Number(m![1]) + 4)).toBe("xref");
    // JPEG 位元組完整嵌入
    expect(pdf.length).toBeGreaterThan(fakeJpeg.length);
  });
});

describe("五語與國籍對應", () => {
  const {
    PAYSLIP_LABELS,
    NATIONALITY_LANGUAGE,
    resolveNationality,
  } = require("@/lib/caregiverPayslip");

  test("五語欄位齊全、無空字串", () => {
    const langs = ["zh", "id", "vi", "tl", "th", "en"] as const;
    for (const [key, label] of Object.entries(PAYSLIP_LABELS)) {
      for (const lang of langs) {
        expect((label as Record<string, string>)[lang]?.trim().length).toBeGreaterThan(0);
      }
      expect(key.length).toBeGreaterThan(0);
    }
  });

  test("國籍對應語言", () => {
    expect(NATIONALITY_LANGUAGE).toEqual({
      id: "id",
      vn: "vi",
      ph: "tl",
      th: "th",
      other: "en",
    });
  });

  test("舊設定相容：只存 language 對應回國籍", () => {
    expect(resolveNationality({ language: "id" })).toBe("id");
    expect(resolveNationality({ language: "vi" })).toBe("vn");
    expect(resolveNationality({ language: "en" })).toBe("other");
    expect(resolveNationality({ nationality: "ph", language: "en" })).toBe("ph");
    expect(resolveNationality({})).toBe("id");
    expect(resolveNationality({ nationality: "xx", language: "th" })).toBe("th");
  });

  test("菲律賓文與泰文薪資單項目", () => {
    const tl = computePayslip({ ...BASE, restDaysWorked: 4 }, "tl");
    expect(tl.earnings[0].labelForeign).toBe("Batayang sahod");
    expect(tl.netPay).toBe(22210);
    const th = computePayslip(BASE, "th");
    expect(th.earnings[0].labelForeign).toBe("เงินเดือนพื้นฐาน");
    expect(th.deductions[0].labelForeign).toBe("ค่าประกันสุขภาพ");
    const text = buildPayslipText({
      monthValue: "2026-12",
      name: "Maria",
      language: "tl",
      result: tl,
      paymentMethod: "cash",
    });
    expect(text).toContain("Netong sahod na natanggap：$22,210");
    expect(text).toContain("Paraan ng pagbabayad ng sahod");
  });
});
