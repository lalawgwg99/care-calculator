/**
 * 照顧費家人分攤計算邏輯（純函式，無後端）。
 *
 * 設計原則：
 * - 一個人記帳、產結算表、傳到家族 LINE 群組，全家看同一份。
 * - 狀態編碼進 URL hash（base64url JSON、壓短鍵名），分享連結帶完整資料；
 *   家人打開可改、改完再傳回，以最新連結為準。
 * - 照顧天數只顯示、不折算金額（出力與出錢分開講，避免把親情秤斤論兩）。
 * - 金額一律整數元；比例捨入差額歸到應分攤最多的人，總和守恆。
 */

export interface SplitMember {
  name: string;
  /** 分攤比例（百分比，可到小數一位；全體總和須為 100） */
  percent: number;
  /** 本月照顧天數（選填，只顯示不折錢） */
  careDays: number;
}

export interface SplitExpense {
  label: string;
  amount: number;
  /** 誰先付的（家人名單索引） */
  payerIndex: number;
  /** 費用月份 "2026-12" */
  month: string;
}

export interface FamilySplitState {
  /** 結算月份 "2026-12" */
  month: string;
  members: SplitMember[];
  expenses: SplitExpense[];
}

export interface MemberSettlement {
  name: string;
  percent: number;
  careDays: number;
  /** 應分攤總額 */
  share: number;
  /** 已先付總額 */
  paid: number;
  /** 差額 = 已先付 − 應分攤；正數應退回、負數應再出 */
  balance: number;
}

export interface SplitTransfer {
  fromIndex: number;
  toIndex: number;
  fromName: string;
  toName: string;
  amount: number;
}

export interface SplitResult {
  total: number;
  percentSum: number;
  /** 比例總和是否為 100（容許 0.05 誤差） */
  percentValid: boolean;
  members: MemberSettlement[];
  transfers: SplitTransfer[];
}

export const MIN_MEMBERS = 2;
export const MAX_MEMBERS = 8;

/**
 * 平均分配百分比（內部四位小數，介面顯示一位）。
 * 用 33.4/33.3/33.3 算 26,352 會變成 8,802/8,775/8,775，不是真平均；
 * 四位小數算出來每人 8,784，總和恆為 100。
 */
export function equalSplitPercents(count: number): number[] {
  if (count <= 0) return [];
  const base = Math.floor((100 / count) * 10000) / 10000;
  const percents = Array.from({ length: count }, () => base);
  const remainder = Math.round((100 - base * count) * 10000) / 10000;
  percents[0] = Math.round((percents[0] + remainder) * 10000) / 10000;
  return percents;
}

export function defaultFamilySplit(month: string): FamilySplitState {
  const names = ["大哥", "二姊", "我"];
  const percents = equalSplitPercents(names.length);
  return {
    month,
    members: names.map((name, i) => ({ name, percent: percents[i], careDays: 0 })),
    expenses: [
      { label: "外籍看護薪資", amount: 26352, payerIndex: 2, month },
    ],
  };
}

function clampAmount(value: number): number {
  if (!Number.isFinite(value) || value < 0) return 0;
  return Math.round(value);
}

export function computeFamilySplit(state: FamilySplitState): SplitResult {
  const members = state.members;
  const total = state.expenses.reduce((sum, e) => sum + clampAmount(e.amount), 0);
  const percentSum =
    Math.round(members.reduce((sum, m) => sum + (Number.isFinite(m.percent) ? m.percent : 0), 0) * 10) / 10;
  const percentValid = Math.abs(percentSum - 100) <= 0.05;

  const paid = members.map(() => 0);
  for (const e of state.expenses) {
    if (e.payerIndex >= 0 && e.payerIndex < members.length) {
      paid[e.payerIndex] += clampAmount(e.amount);
    }
  }

  // 應分攤：逐人四捨五入，捨入差額歸到應分攤最多的人（總和守恆）
  const shares = members.map((m) =>
    percentValid ? Math.round((total * m.percent) / 100) : 0,
  );
  if (percentValid && members.length > 0) {
    const diff = total - shares.reduce((a, b) => a + b, 0);
    if (diff !== 0) {
      let maxIndex = 0;
      for (let i = 1; i < shares.length; i++) {
        if (shares[i] > shares[maxIndex]) maxIndex = i;
      }
      shares[maxIndex] += diff;
    }
  }

  const settlements: MemberSettlement[] = members.map((m, i) => ({
    name: m.name,
    percent: m.percent,
    careDays: m.careDays,
    share: shares[i],
    paid: paid[i],
    balance: paid[i] - shares[i],
  }));

  // 最簡轉帳：欠最多的人先還給應退最多的人（貪心配對）
  const transfers: SplitTransfer[] = [];
  if (percentValid) {
    const debtors = settlements
      .map((s, i) => ({ i, amount: -s.balance }))
      .filter((d) => d.amount > 0)
      .sort((a, b) => b.amount - a.amount);
    const creditors = settlements
      .map((s, i) => ({ i, amount: s.balance }))
      .filter((c) => c.amount > 0)
      .sort((a, b) => b.amount - a.amount);
    let di = 0;
    let ci = 0;
    while (di < debtors.length && ci < creditors.length) {
      const amount = Math.min(debtors[di].amount, creditors[ci].amount);
      if (amount > 0) {
        transfers.push({
          fromIndex: debtors[di].i,
          toIndex: creditors[ci].i,
          fromName: members[debtors[di].i].name,
          toName: members[creditors[ci].i].name,
          amount,
        });
      }
      debtors[di].amount -= amount;
      creditors[ci].amount -= amount;
      if (debtors[di].amount === 0) di++;
      if (creditors[ci].amount === 0) ci++;
    }
  }

  return { total, percentSum, percentValid, members: settlements, transfers };
}

/* ===== URL hash 編碼（base64url JSON，壓短鍵名） =====
 * 格式：{v:1, m:"2026-12", p:[[姓名,比例,照顧天數],...],
 *        e:[[項目,金額,先付者索引,月份?],...]}（月份與結算月份相同時省略）
 */

/** UTF-8 字串 ↔ binary string（瀏覽器與測試環境都可用，不依賴 TextEncoder） */
function utf8ToBinary(str: string): string {
  return unescape(encodeURIComponent(str));
}

function binaryToUtf8(binary: string): string {
  return decodeURIComponent(escape(binary));
}

export function encodeFamilySplit(state: FamilySplitState): string {
  // 平均分配時比例存 0 當記號，解碼時還原，縮短連結
  const equal = equalSplitPercents(state.members.length);
  const isEqual = state.members.every((m, i) => m.percent === equal[i]);
  const compact = {
    v: 1,
    m: state.month,
    p: state.members.map((m) => [m.name, isEqual ? 0 : m.percent, m.careDays]),
    e: state.expenses.map((e) =>
      e.month === state.month
        ? [e.label, clampAmount(e.amount), e.payerIndex]
        : [e.label, clampAmount(e.amount), e.payerIndex, e.month],
    ),
  };
  const binary = utf8ToBinary(JSON.stringify(compact));
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

const MONTH_RE = /^\d{4}-\d{2}$/;

export function decodeFamilySplit(encoded: string): FamilySplitState | null {
  try {
    const base64 = encoded.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
    const binary = atob(padded);
    const data = JSON.parse(binaryToUtf8(binary)) as {
      v?: unknown;
      m?: unknown;
      p?: unknown;
      e?: unknown;
    };
    if (data.v !== 1 || !Array.isArray(data.p) || !Array.isArray(data.e)) return null;
    const month = typeof data.m === "string" && MONTH_RE.test(data.m) ? data.m : "";
    if (!month) return null;
    if (data.p.length < MIN_MEMBERS || data.p.length > MAX_MEMBERS) return null;

    const members: SplitMember[] = [];
    for (const row of data.p) {
      if (!Array.isArray(row)) return null;
      const [name, percent, careDays] = row as [unknown, unknown, unknown];
      members.push({
        name: typeof name === "string" && name.trim() ? name.trim().slice(0, 12) : "家人",
        percent:
          typeof percent === "number" && Number.isFinite(percent)
            ? Math.min(100, Math.max(0, Math.round(percent * 10000) / 10000))
            : 0,
        careDays:
          typeof careDays === "number" && Number.isFinite(careDays)
            ? Math.min(31, Math.max(0, Math.round(careDays)))
            : 0,
      });
    }

    const expenses: SplitExpense[] = [];
    for (const row of data.e.slice(0, 50)) {
      if (!Array.isArray(row)) return null;
      const [label, amount, payerIndex, expMonth] = row as [
        unknown,
        unknown,
        unknown,
        unknown?,
      ];
      expenses.push({
        label: typeof label === "string" ? label.slice(0, 30) : "",
        amount: typeof amount === "number" ? clampAmount(amount) : 0,
        payerIndex:
          typeof payerIndex === "number" &&
          payerIndex >= 0 &&
          payerIndex < members.length
            ? Math.round(payerIndex)
            : 0,
        month:
          typeof expMonth === "string" && MONTH_RE.test(expMonth) ? expMonth : month,
      });
    }

    if (members.every((m) => m.percent === 0)) {
      const equal = equalSplitPercents(members.length);
      members.forEach((m, i) => {
        m.percent = equal[i];
      });
    }
    return { month, members, expenses };
  } catch {
    return null;
  }
}

/** "2026-12" → "2026 年 12 月"；格式不對回傳原字串 */
export function formatSplitMonth(monthValue: string): string {
  const match = /^(\d{4})-(\d{2})$/.exec(monthValue);
  if (!match) return monthValue;
  return `${match[1]} 年 ${Number(match[2])} 月`;
}

/** 文字版結算表（複製 / LINE 分享用） */
export function buildSplitText(args: {
  state: FamilySplitState;
  result: SplitResult;
  url?: string;
}): string {
  const { state, result, url } = args;
  const money = (n: number) => `$${n.toLocaleString()}`;
  const lines: string[] = [
    `照顧費分攤結算（${formatSplitMonth(state.month)}）`,
    `本月總照顧費：${money(result.total)}`,
    ...(result.percentValid && result.total > 0
      ? [
          result.members.every((m) => m.share === result.members[0].share)
            ? `每人每月出 ${money(result.members[0].share)}，講好就好。`
            : `照比例分，每人出 ${money(Math.min(...result.members.map((m) => m.share)))}–${money(Math.max(...result.members.map((m) => m.share)))}，講好就好。`,
        ]
      : []),
    "—",
  ];
  for (const e of state.expenses) {
    if (e.amount > 0) {
      const payer = state.members[e.payerIndex]?.name ?? "";
      lines.push(`${e.label || "費用"} ${money(e.amount)}（${payer}先付）`);
    }
  }
  lines.push("—");
  for (const m of result.members) {
    const days = m.careDays > 0 ? `，本月顧 ${m.careDays} 天` : "";
    lines.push(`${m.name}：應出 ${money(m.share)}（${m.percent}%）${days}`);
  }
  if (result.transfers.length > 0) {
    lines.push("—");
    lines.push("轉帳這樣結清：");
    for (const t of result.transfers) {
      lines.push(`${t.fromName} 給 ${t.toName} ${money(t.amount)}`);
    }
  } else if (result.percentValid && result.total > 0) {
    lines.push("大家都付清了，不用再轉帳。");
  }
  if (url) {
    lines.push("—");
    lines.push(`明細在這裡，改了再傳回來以最新連結為準：${url}`);
  }
  return lines.join("\n");
}

/* ===== 每月摘要模板（貼家族群組） ===== */

export function buildMonthlySummary(args: {
  state: FamilySplitState;
  result: SplitResult;
}): string {
  const { state, result } = args;
  const money = (n: number) => `$${n.toLocaleString()}`;
  const lines = [
    `【${formatSplitMonth(state.month)}照顧費摘要】`,
    `本月總共 ${money(result.total)}`,
  ];
  for (const m of result.members) {
    lines.push(`${m.name}應攤 ${money(m.share)}（已先付 ${money(m.paid)}）`);
  }
  if (result.transfers.length > 0) {
    lines.push("轉帳結清：");
    for (const t of result.transfers) {
      lines.push(`・${t.fromName} 給 ${t.toName} ${money(t.amount)}`);
    }
  } else if (result.percentValid && result.total > 0) {
    lines.push("大家都付清了，不用再轉帳。");
  }
  lines.push("謝謝大家這個月的照顧與分擔。");
  return lines.join("\n");
}

/* ===== 持續餘額：每月結算歷史（localStorage，免帳號） ===== */

export interface SplitHistoryEntry {
  month: string;
  total: number;
  members: { name: string; share: number; paid: number; balance: number }[];
  transfers: { fromName: string; toName: string; amount: number }[];
  /** 原始狀態快照，供「複製上月設定」帶入家人比例與費用列 */
  state: FamilySplitState;
  savedAt: string;
}

export function makeHistoryEntry(
  state: FamilySplitState,
  result: SplitResult,
  savedAt: string,
): SplitHistoryEntry {
  return {
    month: state.month,
    total: result.total,
    members: result.members.map((m) => ({
      name: m.name,
      share: m.share,
      paid: m.paid,
      balance: m.balance,
    })),
    transfers: result.transfers.map((t) => ({
      fromName: t.fromName,
      toName: t.toName,
      amount: t.amount,
    })),
    state: JSON.parse(JSON.stringify(state)) as FamilySplitState,
    savedAt,
  };
}

/** 同月份覆蓋、依月份新到舊排序，最多留 24 個月 */
export function upsertHistory(
  history: SplitHistoryEntry[],
  entry: SplitHistoryEntry,
): SplitHistoryEntry[] {
  const rest = history.filter((h) => h.month !== entry.month);
  return [...rest, entry]
    .sort((a, b) => b.month.localeCompare(a.month))
    .slice(0, 24);
}

export function parseHistory(raw: string | null): SplitHistoryEntry[] {
  if (!raw) return [];
  try {
    const data = JSON.parse(raw) as unknown;
    if (!Array.isArray(data)) return [];
    return data.filter(
      (h): h is SplitHistoryEntry =>
        !!h &&
        typeof h === "object" &&
        typeof (h as SplitHistoryEntry).month === "string" &&
        MONTH_RE.test((h as SplitHistoryEntry).month) &&
        Array.isArray((h as SplitHistoryEntry).members) &&
        !!(h as SplitHistoryEntry).state,
    );
  } catch {
    return [];
  }
}

/** 累計誰欠誰：各月 balance 加總（正＝累計多付、應退回；負＝累計少付） */
export function cumulativeBalances(
  history: SplitHistoryEntry[],
): { name: string; balance: number }[] {
  const map = new Map<string, number>();
  for (const h of history) {
    for (const m of h.members) {
      map.set(m.name, (map.get(m.name) ?? 0) + m.balance);
    }
  }
  return [...map.entries()]
    .map(([name, balance]) => ({ name, balance }))
    .sort((a, b) => b.balance - a.balance);
}

/** 複製上月設定：家人比例與費用列帶入新月份（費用月份同步更新） */
export function copyPreviousMonth(
  entry: SplitHistoryEntry,
  newMonth: string,
): FamilySplitState {
  return {
    month: newMonth,
    members: entry.state.members.map((m) => ({ ...m })),
    expenses: entry.state.expenses.map((e) => ({ ...e, month: newMonth })),
  };
}
