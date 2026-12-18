import {
  buildSplitText,
  computeFamilySplit,
  decodeFamilySplit,
  defaultFamilySplit,
  encodeFamilySplit,
  equalSplitPercents,
  type FamilySplitState,
} from "@/lib/familySplit";

describe("equalSplitPercents", () => {
  test("2–8 人平均分配總和恆為 100", () => {
    for (let n = 2; n <= 8; n++) {
      const percents = equalSplitPercents(n);
      expect(percents).toHaveLength(n);
      expect(Math.round(percents.reduce((a, b) => a + b, 0) * 10000) / 10000).toBe(100);
    }
  });

  test("三人平均內部四位小數，介面顯示 33.3", () => {
    expect(equalSplitPercents(3)).toEqual([33.3334, 33.3333, 33.3333]);
  });
});

describe("computeFamilySplit 範例驗算", () => {
  test("三人平均、總額 26,352 由「我」先付 → 每人應攤 8,784，大哥/二姊各給我 8,784", () => {
    const state = defaultFamilySplit("2026-12");
    const result = computeFamilySplit(state);
    expect(result.total).toBe(26352);
    expect(result.percentValid).toBe(true);
    // 真平均 26,352 ÷ 3 = 8,784
    expect(result.members.map((m) => m.share)).toEqual([8784, 8784, 8784]);
    expect(result.members[2].paid).toBe(26352);
    expect(result.members[2].balance).toBe(17568);
    expect(result.transfers).toEqual([
      { fromIndex: 0, toIndex: 2, fromName: "大哥", toName: "我", amount: 8784 },
      { fromIndex: 1, toIndex: 2, fromName: "二姊", toName: "我", amount: 8784 },
    ]);
  });

  test("依收入比例 50/30/20，多人先付，轉帳最簡且守恆", () => {
    const state: FamilySplitState = {
      month: "2026-12",
      members: [
        { name: "大哥", percent: 50, careDays: 2 },
        { name: "二姊", percent: 30, careDays: 8 },
        { name: "我", percent: 20, careDays: 20 },
      ],
      expenses: [
        { label: "外籍看護薪資", amount: 26352, payerIndex: 2, month: "2026-12" },
        { label: "醫療", amount: 3648, payerIndex: 0, month: "2026-12" },
      ],
    };
    const result = computeFamilySplit(state);
    expect(result.total).toBe(30000);
    expect(result.members.map((m) => m.share)).toEqual([15000, 9000, 6000]);
    expect(result.members.map((m) => m.paid)).toEqual([3648, 0, 26352]);
    expect(result.members.map((m) => m.balance)).toEqual([-11352, -9000, 20352]);
    const transferred = result.transfers.reduce((a, t) => a + t.amount, 0);
    expect(transferred).toBe(20352);
    expect(result.transfers).toHaveLength(2);
    expect(result.transfers.every((t) => t.toName === "我")).toBe(true);
  });

  test("捨入差額歸應分攤最多的人，總和守恆（多組金額掃描）", () => {
    for (const total of [1, 100, 999, 10000, 26352, 30001, 123457]) {
      const state: FamilySplitState = {
        month: "2026-12",
        members: [
          { name: "甲", percent: 33.4, careDays: 0 },
          { name: "乙", percent: 33.3, careDays: 0 },
          { name: "丙", percent: 33.3, careDays: 0 },
        ],
        expenses: [{ label: "費用", amount: total, payerIndex: 0, month: "2026-12" }],
      };
      const result = computeFamilySplit(state);
      expect(result.members.reduce((a, m) => a + m.share, 0)).toBe(total);
      expect(result.members.reduce((a, m) => a + m.balance, 0)).toBe(0);
      const transferred = result.transfers.reduce((a, t) => a + t.amount, 0);
      const owed = result.members
        .filter((m) => m.balance < 0)
        .reduce((a, m) => a - m.balance, 0);
      expect(transferred).toBe(owed);
    }
  });

  test("比例總和不是 100 時 percentValid 為 false、不產轉帳", () => {
    const state = defaultFamilySplit("2026-12");
    state.members[0].percent = 50;
    const result = computeFamilySplit(state);
    expect(result.percentSum).toBe(116.7);
    expect(result.percentValid).toBe(false);
    expect(result.transfers).toEqual([]);
  });

  test("照顧天數不影響金額", () => {
    const a = defaultFamilySplit("2026-12");
    const b = defaultFamilySplit("2026-12");
    b.members[2].careDays = 25;
    expect(computeFamilySplit(b).members.map((m) => m.share)).toEqual(
      computeFamilySplit(a).members.map((m) => m.share),
    );
  });
});

describe("URL hash 編碼", () => {
  test("範例資料編碼→解碼完整還原", () => {
    const state = defaultFamilySplit("2026-12");
    state.members[2].careDays = 20;
    state.expenses.push({
      label: "輔具",
      amount: 4500,
      payerIndex: 1,
      month: "2026-11",
    });
    const encoded = encodeFamilySplit(state);
    expect(encoded).not.toMatch(/[+/=]/);
    expect(decodeFamilySplit(encoded)).toEqual(state);
  });

  test("亂碼與竄改資料回傳 null", () => {
    expect(decodeFamilySplit("")).toBeNull();
    expect(decodeFamilySplit("!!!not-base64!!!")).toBeNull();
    expect(decodeFamilySplit(encodeFamilySplit(defaultFamilySplit("2026-12")).slice(0, 8))).toBeNull();
  });

  test("範例資料 hash 長度在可分享範圍", () => {
    const encoded = encodeFamilySplit(defaultFamilySplit("2026-12"));
    // eslint-disable-next-line no-console
    console.log(`範例 hash 長度：${encoded.length} 字元`);
    expect(encoded.length).toBeLessThan(200);
  });
});

describe("buildSplitText", () => {
  test("文字版含總額、每人應出、誰給誰與連結", () => {
    const state = defaultFamilySplit("2026-12");
    const result = computeFamilySplit(state);
    const text = buildSplitText({ state, result, url: "https://carepilot1966.com/tools/family-split#abc" });
    expect(text).toContain("本月總照顧費：$26,352");
    expect(text).toContain("大哥：應出 $8,784");
    expect(text).toContain("大哥 給 我 $8,784");
    expect(text).toContain("二姊 給 我 $8,784");
    expect(text).toContain("https://carepilot1966.com/tools/family-split#abc");
  });
});
