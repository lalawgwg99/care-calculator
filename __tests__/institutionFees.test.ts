import {
  ASK_CHECKLIST,
  COUNTY_FEE_RANGES,
  FEE_COMPONENTS,
  NURSING_CAPS,
  UNCHECKED_CITIES,
  median,
  nursingRangeMedian,
} from "@/lib/institutionFees";

describe("機構月費縣市標準資料完整性", () => {
  test("22 縣市齊全、區間低<=高", () => {
    expect(COUNTY_FEE_RANGES).toHaveLength(22);
    for (const r of COUNTY_FEE_RANGES) {
      for (const range of [r.longTerm, r.nursing, r.dementia, r.residential]) {
        if (range) expect(range[0]).toBeLessThanOrEqual(range[1]);
      }
      expect(r.nursing).not.toBeNull();
    }
  });

  test("護理之家上限每筆有來源與查證日；未查到明寫", () => {
    for (const c of NURSING_CAPS) {
      expect(c.sourceUrl.startsWith("http")).toBe(true);
      expect(c.checkedAt).toBe("2026-12-27");
      expect(c.sourceLabel.length).toBeGreaterThan(0);
    }
    const withCap = NURSING_CAPS.filter((c) => c.cap !== null);
    expect(withCap.length).toBeGreaterThanOrEqual(8);
    // 查到上限 + 未查到清單 + 新北市 = 22 縣市不重不漏
    const covered = new Set([...NURSING_CAPS.map((c) => c.city), ...UNCHECKED_CITIES]);
    expect(covered.size).toBe(22);
  });

  test("問價清單十項、月費組成齊全", () => {
    expect(ASK_CHECKLIST).toHaveLength(10);
    expect(FEE_COMPONENTS.length).toBeGreaterThanOrEqual(5);
  });

  test("中位數計算", () => {
    expect(median([1, 3, 2])).toBe(2);
    expect(median([1, 2, 3, 4])).toBe(3);
    expect(median([])).toBe(0);
    const mid = nursingRangeMedian();
    expect(mid).toBeGreaterThan(20000);
    expect(mid).toBeLessThan(50000);
  });
});
