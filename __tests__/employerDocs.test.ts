import {
  buildAnnualRecordDoc,
  buildRestRecordDoc,
  buildSettlementDoc,
  computeAnnualRecord,
  computeSettlement,
  sundaysOfMonth,
} from "@/lib/employerDocs";
import {
  buildMonthlySummary,
  computeFamilySplit,
  copyPreviousMonth,
  cumulativeBalances,
  decodeFamilySplit,
  defaultFamilySplit,
  encodeFamilySplit,
  makeHistoryEntry,
  parseHistory,
  upsertHistory,
} from "@/lib/familySplit";

describe("雇主文件包", () => {
  test("休假紀錄：2026-12 星期日與未休加班費", () => {
    const sundays = sundaysOfMonth(2026, 12);
    expect(sundays).toEqual([6, 13, 20, 27]);
    const doc = buildRestRecordDoc({
      input: {
        monthValue: "2026-12",
        sundays: sundays.map((day) => ({ day, worked: day !== 27 })),
      },
      name: "Sari",
      employerName: "",
      language: "id",
      monthlyWage: 20000,
    });
    expect(doc.rows).toHaveLength(5);
    expect(doc.rows[4].value).toContain("2,001"); // 667×3
    expect(doc.titleForeign).toBe("Catatan hari libur");
  });

  test("結算單：整月＋未休4天＋特休7天−健保", () => {
    const input = {
      monthlyWage: 20000,
      finalMonthWorkedDays: 30,
      restDaysWorked: 4,
      annualLeaveCashDays: 7,
      bonusAmount: 0,
      nhiCopayEnabled: true,
      roomBoardFee: 0,
    };
    const r = computeSettlement(input);
    expect(r.finalMonthSalary).toBe(20000);
    expect(r.overtimePay).toBe(2668);
    expect(r.annualLeavePay).toBe(4669);
    expect(r.netPay).toBe(20000 + 2668 + 4669 - 458);
    const doc = buildSettlementDoc({
      input,
      result: r,
      name: "",
      employerName: "",
      language: "th",
    });
    expect(doc.totalValue).toBe("$26,879");
  });

  test("結算單：月中離職依比例", () => {
    const r = computeSettlement({
      monthlyWage: 20000,
      finalMonthWorkedDays: 15,
      restDaysWorked: 0,
      annualLeaveCashDays: 0,
      bonusAmount: 0,
      nhiCopayEnabled: false,
      roomBoardFee: 0,
    });
    expect(r.finalMonthSalary).toBe(667 * 15);
  });

  test("年度紀錄：每月未休4天，年度合計", () => {
    const { rows, annualNetTotal } = computeAnnualRecord({
      year: 2026,
      monthlyWage: 20000,
      restDaysPerMonth: Array(12).fill(4),
      nhiCopayEnabled: true,
    });
    expect(rows[0].netPay).toBe(22210);
    expect(annualNetTotal).toBe(22210 * 12);
    const doc = buildAnnualRecordDoc({
      input: {
        year: 2026,
        monthlyWage: 20000,
        restDaysPerMonth: Array(12).fill(4),
        nhiCopayEnabled: true,
      },
      name: "",
      employerName: "",
      language: "vi",
    });
    expect(doc.rows).toHaveLength(12);
    expect(doc.totalValue).toBe("$266,520");
  });
});

describe("分攤持續餘額", () => {
  const state = defaultFamilySplit("2026-12");
  const result = computeFamilySplit(state);

  test("每月摘要含月份、總額、應攤、轉帳", () => {
    const text = buildMonthlySummary({ state, result });
    expect(text).toContain("2026 年 12 月照顧費摘要");
    expect(text).toContain("$26,352");
    expect(text).toContain("應攤 $8,784");
    expect(text).toContain("給 我 $8,784");
  });

  test("歷史累計與同月覆蓋", () => {
    const dec = makeHistoryEntry(state, result, "2026-12-25T00:00:00Z");
    const janState = { ...defaultFamilySplit("2027-01") };
    const jan = makeHistoryEntry(
      janState,
      computeFamilySplit(janState),
      "2027-01-25T00:00:00Z",
    );
    let history = upsertHistory([], dec);
    history = upsertHistory(history, jan);
    expect(history.map((h) => h.month)).toEqual(["2027-01", "2026-12"]);
    history = upsertHistory(history, dec);
    expect(history).toHaveLength(2);
    const cum = cumulativeBalances(history);
    const me = cum.find((c) => c.name === "我");
    expect(me?.balance).toBe((26352 - 8784) * 2);
  });

  test("複製上月設定帶入比例與費用、月份更新", () => {
    const entry = makeHistoryEntry(state, result, "2026-12-25T00:00:00Z");
    const next = copyPreviousMonth(entry, "2027-01");
    expect(next.month).toBe("2027-01");
    expect(next.members.map((m) => m.name)).toEqual(["大哥", "二姊", "我"]);
    expect(next.expenses[0].month).toBe("2027-01");
    expect(computeFamilySplit(next).members[0].share).toBe(8784);
  });

  test("歷史解析容錯與舊分享連結相容", () => {
    expect(parseHistory(null)).toEqual([]);
    expect(parseHistory("not json")).toEqual([]);
    expect(parseHistory('[{"month":"bad"}]')).toEqual([]);
    const encoded = encodeFamilySplit(state);
    const decoded = decodeFamilySplit(encoded);
    expect(decoded?.month).toBe("2026-12");
    expect(computeFamilySplit(decoded!).members[0].share).toBe(8784);
  });
});
