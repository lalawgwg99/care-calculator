"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Icon from "@/components/Icon";
import {
  MAX_MEMBERS,
  MIN_MEMBERS,
  buildMonthlySummary,
  buildSplitText,
  computeFamilySplit,
  copyPreviousMonth,
  cumulativeBalances,
  decodeFamilySplit,
  defaultFamilySplit,
  encodeFamilySplit,
  equalSplitPercents,
  formatSplitMonth,
  makeHistoryEntry,
  parseHistory,
  upsertHistory,
  type FamilySplitState,
  type SplitHistoryEntry,
} from "@/lib/familySplit";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

const STORAGE_KEY = "carepilot_family_split";
const HISTORY_KEY = "carepilot_family_split_history";
const QUICK_EXPENSES = ["機構月費", "輔具", "醫療", "交通", "營養品"];

function currentMonthValue(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

function money(n: number): string {
  return `$${n.toLocaleString()}`;
}

const inputClass =
  "w-full min-h-[48px] rounded-md border border-apple-gray-300 bg-white px-3 text-[16px] text-apple-gray-900 outline-none focus:border-teal-600";
const labelClass = "block text-[14px] font-medium text-apple-gray-700 mb-1.5";
const removeBtnClass =
  "min-w-[44px] min-h-[44px] shrink-0 inline-flex items-center justify-center rounded-md text-apple-gray-500 active:bg-red-50 active:text-red-700 disabled:opacity-30";

export default function FamilySplit() {
  const [state, setState] = useState<FamilySplitState>(() =>
    defaultFamilySplit(currentMonthValue()),
  );
  const [copyState, setCopyState] = useState<"idle" | "link" | "text" | "summary" | "failed">("idle");
  const [history, setHistory] = useState<SplitHistoryEntry[]>([]);
  const [savedNote, setSavedNote] = useState(false);
  const [exampleLoaded, setExampleLoaded] = useState(false);
  const hydrated = useRef(false);

  // 進站還原：分享連結 hash 優先，其次上次存在這台裝置的資料
  useEffect(() => {
    const fromHash = window.location.hash.slice(1);
    const decoded = fromHash ? decodeFamilySplit(fromHash) : null;
    if (decoded) {
      setState(decoded);
    } else {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        const saved = raw ? decodeFamilySplit(raw) : null;
        if (saved) setState(saved);
      } catch {
        // localStorage 不可用就用預設範例
      }
    }
    try {
      setHistory(parseHistory(window.localStorage.getItem(HISTORY_KEY)));
    } catch {
      // 歷史讀不到不影響使用
    }
    hydrated.current = true;
  }, []);

  // 每次修改存回裝置，並同步網址 hash（複製網址列就是最新版）
  useEffect(() => {
    if (!hydrated.current) return;
    const encoded = encodeFamilySplit(state);
    try {
      window.localStorage.setItem(STORAGE_KEY, encoded);
    } catch {
      // 存不進去不影響使用
    }
    window.history.replaceState(null, "", `#${encoded}`);
  }, [state]);

  const result = useMemo(() => computeFamilySplit(state), [state]);
  const shareUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}${window.location.pathname}#${encodeFamilySplit(state)}`
      : "";
  const splitText = buildSplitText({ state, result, url: shareUrl });
  const lineShareUrl = `https://line.me/R/msg/text/?${encodeURIComponent(splitText)}`;

  const trackShare = (action: "link" | "line" | "copy" | "summary") => {
    window.gtag?.("event", "family_split_share", { action });
  };

  const copyText = async (text: string, kind: "link" | "text" | "summary") => {
    trackShare(kind === "link" ? "link" : kind === "summary" ? "summary" : "copy");
    try {
      await navigator.clipboard.writeText(text);
      setCopyState(kind);
    } catch {
      try {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand("copy");
        document.body.removeChild(ta);
        setCopyState(ok ? kind : "failed");
      } catch {
        setCopyState("failed");
      }
    }
    setTimeout(() => setCopyState("idle"), 3000);
  };

  const updateMember = (index: number, patch: Partial<FamilySplitState["members"][number]>) => {
    setState((s) => ({
      ...s,
      members: s.members.map((m, i) => (i === index ? { ...m, ...patch } : m)),
    }));
  };

  const addMember = () => {
    setState((s) => {
      if (s.members.length >= MAX_MEMBERS) return s;
      const members = [...s.members, { name: "", percent: 0, careDays: 0 }];
      const percents = equalSplitPercents(members.length);
      return {
        ...s,
        members: members.map((m, i) => ({ ...m, percent: percents[i] })),
      };
    });
  };

  const removeMember = (index: number) => {
    setState((s) => {
      if (s.members.length <= MIN_MEMBERS) return s;
      const members = s.members.filter((_, i) => i !== index);
      const percents = equalSplitPercents(members.length);
      return {
        ...s,
        members: members.map((m, i) => ({ ...m, percent: percents[i] })),
        expenses: s.expenses.map((e) => ({
          ...e,
          payerIndex:
            e.payerIndex === index ? 0 : e.payerIndex > index ? e.payerIndex - 1 : e.payerIndex,
        })),
      };
    });
  };

  const resetEqual = () => {
    setState((s) => {
      const percents = equalSplitPercents(s.members.length);
      return { ...s, members: s.members.map((m, i) => ({ ...m, percent: percents[i] })) };
    });
  };

  const updateExpense = (index: number, patch: Partial<FamilySplitState["expenses"][number]>) => {
    setState((s) => ({
      ...s,
      expenses: s.expenses.map((e, i) => (i === index ? { ...e, ...patch } : e)),
    }));
  };

  const addExpense = (label = "") => {
    setState((s) => ({
      ...s,
      expenses: [...s.expenses, { label, amount: 0, payerIndex: 0, month: s.month }],
    }));
  };

  const removeExpense = (index: number) => {
    setState((s) => ({ ...s, expenses: s.expenses.filter((_, i) => i !== index) }));
  };

  const parseMoney = (raw: string): number => {
    const n = Number(raw.replace(/[^\d]/g, ""));
    return Number.isFinite(n) ? n : 0;
  };

  const percentDiff = Math.round((100 - result.percentSum) * 10) / 10;
  const monthlySummary = buildMonthlySummary({ state, result });
  const cumulative = cumulativeBalances(history);
  const latestHistory = history[0];

  const saveToHistory = () => {
    const entry = makeHistoryEntry(state, result, new Date().toISOString());
    const next = upsertHistory(history, entry);
    setHistory(next);
    try {
      window.localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
    } catch {
      // 存不進去不影響使用
    }
    setSavedNote(true);
    setTimeout(() => setSavedNote(false), 3000);
  };

  const loadExample = () => {
    setState(defaultFamilySplit(state.month));
    setExampleLoaded(true);
  };
  const clearExample = () => {
    setState({
      month: state.month,
      members: state.members.map((m) => ({ ...m, careDays: 0 })),
      expenses: [{ label: "", amount: 0, payerIndex: 0, month: state.month }],
    });
    setExampleLoaded(false);
  };

  return (
    <div>
      <div className="grid lg:grid-cols-2 gap-10 items-start">
        {/* ===== 輸入區 ===== */}
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-6">
            <button
              type="button"
              onClick={loadExample}
              className="min-h-[48px] px-4 rounded-md border border-teal-700 text-teal-800 bg-white text-[15px] font-semibold active:bg-teal-50"
            >
              看範例（三人每人 $8,784）
            </button>
            {exampleLoaded && (
              <button
                type="button"
                onClick={clearExample}
                className="min-h-[48px] px-4 rounded-md text-apple-gray-600 text-[15px] font-medium active:bg-apple-gray-100"
              >
                清除範例
              </button>
            )}
            {latestHistory && latestHistory.month !== state.month && (
              <button
                type="button"
                onClick={() => setState(copyPreviousMonth(latestHistory, state.month))}
                className="min-h-[48px] px-4 rounded-md border border-apple-gray-300 text-apple-gray-700 bg-white text-[15px] font-semibold active:bg-teal-50"
              >
                複製上月設定（{formatSplitMonth(latestHistory.month)}）
              </button>
            )}
          </div>
          <section aria-label="家人與分攤比例">
            <div className="flex items-baseline justify-between gap-3 mb-1">
              <h2 className="text-[18px] font-bold text-apple-gray-900">1. 誰一起分、怎麼分</h2>
              <button
                type="button"
                onClick={resetEqual}
                className="min-h-[44px] px-3 text-[14px] font-semibold text-teal-700 underline underline-offset-4"
              >
                平均分
              </button>
            </div>
            <p className="text-[14px] text-apple-gray-500 mb-3">
              先講好比例再記帳，之後才不會吵。照顧天數只寫給大家看、不折算金額——出力的人被看見，錢照比例算。
            </p>

            <div className="space-y-4">
              {state.members.map((member, i) => (
                <div key={i} className="border-b border-hairline pb-4">
                  <div className="flex items-end gap-2">
                    <div className="flex-1 min-w-0">
                      <label htmlFor={`member-name-${i}`} className={labelClass}>
                        家人 {i + 1}
                      </label>
                      <input
                        id={`member-name-${i}`}
                        type="text"
                        className={inputClass}
                        value={member.name}
                        placeholder="例：大哥"
                        maxLength={12}
                        onChange={(e) => updateMember(i, { name: e.target.value })}
                      />
                    </div>
                    <div className="w-[104px] shrink-0">
                      <label htmlFor={`member-percent-${i}`} className={labelClass}>
                        分攤 %
                      </label>
                      <input
                        id={`member-percent-${i}`}
                        type="number"
                        inputMode="decimal"
                        min={0}
                        max={100}
                        step={0.1}
                        className={inputClass}
                        value={Math.round(member.percent * 10) / 10 || ""}
                        placeholder="0"
                        onChange={(e) => {
                          const v = Number(e.target.value);
                          if (!Number.isFinite(v)) return;
                          // 顯示一位小數；沒真的改數字就保留平均的精確值
                          if (v === Math.round(member.percent * 10) / 10) return;
                          updateMember(i, { percent: Math.min(100, Math.max(0, v)) });
                        }}
                      />
                    </div>
                    <div className="w-[88px] shrink-0">
                      <label htmlFor={`member-days-${i}`} className={labelClass}>
                        顧幾天
                      </label>
                      <input
                        id={`member-days-${i}`}
                        type="number"
                        inputMode="numeric"
                        min={0}
                        max={31}
                        className={inputClass}
                        value={member.careDays || ""}
                        placeholder="選填"
                        onChange={(e) =>
                          updateMember(i, {
                            careDays: Math.min(31, parseMoney(e.target.value)),
                          })
                        }
                      />
                    </div>
                    <button
                      type="button"
                      aria-label={`移除${member.name || `家人 ${i + 1}`}`}
                      className={removeBtnClass}
                      disabled={state.members.length <= MIN_MEMBERS}
                      onClick={() => removeMember(i)}
                    >
                      <Icon name="x" size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between gap-3 mt-3">
              <button
                type="button"
                onClick={addMember}
                disabled={state.members.length >= MAX_MEMBERS}
                className="min-h-[48px] px-4 rounded-md border border-teal-700 text-teal-800 bg-white text-[15px] font-semibold disabled:opacity-30 active:bg-teal-50"
              >
                ＋ 加一位家人
              </button>
              <p
                className={`text-[14px] font-semibold ${
                  result.percentValid ? "text-teal-700" : "text-red-700"
                }`}
                role="status"
              >
                {result.percentValid
                  ? `比例合計 ${result.percentSum}% ✓`
                  : `比例合計 ${result.percentSum}%，${percentDiff > 0 ? `還差 ${percentDiff}%` : `多了 ${-percentDiff}%`}`}
              </p>
            </div>
          </section>

          <section aria-label="費用清單" className="mt-10">
            <div className="flex items-end justify-between gap-3 mb-1">
              <h2 className="text-[18px] font-bold text-apple-gray-900">2. 這個月花了什麼</h2>
              <div className="w-[150px] min-w-0 shrink-0">
                <label htmlFor="split-month" className={labelClass}>
                  結算月份
                </label>
                <input
                  id="split-month"
                  type="month"
                  className={inputClass}
                  value={state.month}
                  suppressHydrationWarning
                  onChange={(e) =>
                    setState((s) => ({
                      ...s,
                      month: e.target.value,
                      expenses: s.expenses.map((exp) =>
                        exp.month === s.month ? { ...exp, month: e.target.value } : exp,
                      ),
                    }))
                  }
                />
              </div>
            </div>
            <p className="text-[14px] text-apple-gray-500 mb-3">
              誰先付的就記誰，結算時自動算誰該補給誰。
            </p>

            <div className="space-y-4">
              {state.expenses.map((expense, i) => (
                <div key={i} className="border-b border-hairline pb-4">
                  <div className="flex items-end gap-2">
                    <div className="flex-1 min-w-0">
                      <label htmlFor={`expense-label-${i}`} className={labelClass}>
                        項目
                      </label>
                      <input
                        id={`expense-label-${i}`}
                        type="text"
                        className={inputClass}
                        value={expense.label}
                        placeholder="例：外籍看護薪資"
                        maxLength={30}
                        onChange={(e) => updateExpense(i, { label: e.target.value })}
                      />
                    </div>
                    <div className="w-[120px] shrink-0">
                      <label htmlFor={`expense-amount-${i}`} className={labelClass}>
                        金額（元）
                      </label>
                      <input
                        id={`expense-amount-${i}`}
                        type="number"
                        inputMode="numeric"
                        min={0}
                        className={inputClass}
                        value={expense.amount || ""}
                        placeholder="0"
                        onChange={(e) =>
                          updateExpense(i, { amount: parseMoney(e.target.value) })
                        }
                      />
                    </div>
                    <button
                      type="button"
                      aria-label={`移除${expense.label || "這筆費用"}`}
                      className={removeBtnClass}
                      onClick={() => removeExpense(i)}
                    >
                      <Icon name="x" size={18} />
                    </button>
                  </div>
                  <div className="flex items-end gap-2 mt-2">
                    <div className="flex-1 min-w-0">
                      <label htmlFor={`expense-payer-${i}`} className={labelClass}>
                        誰先付的
                      </label>
                      <select
                        id={`expense-payer-${i}`}
                        className={inputClass}
                        value={expense.payerIndex}
                        onChange={(e) =>
                          updateExpense(i, { payerIndex: Number(e.target.value) })
                        }
                      >
                        {state.members.map((m, mi) => (
                          <option key={mi} value={mi}>
                            {m.name || `家人 ${mi + 1}`}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="w-[172px] shrink-0">
                      <label htmlFor={`expense-month-${i}`} className={labelClass}>
                        費用月份
                      </label>
                      <input
                        id={`expense-month-${i}`}
                        type="month"
                        className={inputClass}
                        value={expense.month}
                        onChange={(e) => updateExpense(i, { month: e.target.value })}
                      />
                    </div>
                    <span className="min-w-[44px] shrink-0" aria-hidden="true" />
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-2 mt-4">
              <button
                type="button"
                onClick={() => addExpense()}
                className="min-h-[48px] px-4 rounded-md border border-teal-700 text-teal-800 bg-white text-[15px] font-semibold active:bg-teal-50"
              >
                ＋ 加一筆費用
              </button>
              {QUICK_EXPENSES.map((label) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => addExpense(label)}
                  className="min-h-[48px] px-3 rounded-md bg-teal-50 text-teal-800 text-[14px] font-medium active:bg-teal-100"
                >
                  ＋{label}
                </button>
              ))}
            </div>
          </section>
        </div>

        {/* ===== 結算區 ===== */}
        <div className="lg:sticky lg:top-24">
          <section aria-label="結算結果">
            <h2 className="text-[18px] font-bold text-apple-gray-900 mb-1">
              3. 結算（{formatSplitMonth(state.month)}）
            </h2>
            <p className="text-[14px] text-apple-gray-500">本月總照顧費</p>
            <p className="text-[48px] leading-tight font-bold text-teal-700 tabular-nums">
              {money(result.total)}
            </p>
            {result.percentValid && result.total > 0 && (
              <>
                <p className="text-[16px] font-medium text-apple-gray-900 leading-relaxed mt-1" data-testid="split-judgment">
                  {result.members.every((m) => m.share === result.members[0].share)
                    ? `每人每月出 ${money(result.members[0].share)}，傳到家族群組講好就好。`
                    : `照比例分，每人出 ${money(Math.min(...result.members.map((m) => m.share)))}–${money(Math.max(...result.members.map((m) => m.share)))}，傳到家族群組講好就好。`}
                </p>
                <p className="text-[13px] text-apple-gray-500 leading-relaxed mt-1" data-testid="split-assumption">
                  以 {result.members.length} 人分攤、比例 {result.members.map((m) => `${Math.round(m.percent * 10) / 10}%`).join("／")} 試算。
                </p>
              </>
            )}

            {!result.percentValid ? (
              <p className="text-[15px] text-red-700 leading-relaxed mt-2" role="alert">
                比例合計是 {result.percentSum}%，要剛好 100% 才能結算。
                {percentDiff > 0 ? `還差 ${percentDiff}%，` : `多了 ${-percentDiff}%，`}
                調好上面每個人的 %，或按「平均分」。
              </p>
            ) : (
              <>
                <dl className="mt-2">
                  {result.members.map((m, i) => (
                    <div key={i} className="py-3 border-b border-hairline">
                      <div className="flex items-baseline justify-between gap-3">
                        <dt className="text-[16px] font-semibold text-apple-gray-900">
                          {m.name || `家人 ${i + 1}`}
                          <span className="ml-2 text-[13px] font-normal text-apple-gray-500">
                            {Math.round(m.percent * 10) / 10}%
                            {m.careDays > 0 && `・本月顧 ${m.careDays} 天`}
                          </span>
                        </dt>
                        <dd className="text-[18px] font-bold text-apple-gray-900 tabular-nums">
                          應出 {money(m.share)}
                        </dd>
                      </div>
                      <p className="text-[14px] text-apple-gray-500 mt-0.5">
                        已先付 {money(m.paid)}
                        {m.balance > 0 && (
                          <span className="text-teal-700 font-semibold">
                            ，應退回 {money(m.balance)}
                          </span>
                        )}
                        {m.balance < 0 && (
                          <span className="text-red-700 font-semibold">
                            ，還要再出 {money(-m.balance)}
                          </span>
                        )}
                        {m.balance === 0 && result.total > 0 && "，剛好付清"}
                      </p>
                    </div>
                  ))}
                </dl>

                <div className="mt-5 bg-teal-50 rounded-md px-4 py-4">
                  <h3 className="text-[16px] font-bold text-apple-gray-900 mb-2">
                    轉帳這樣結清
                  </h3>
                  {result.transfers.length > 0 ? (
                    <ul className="space-y-2">
                      {result.transfers.map((t, i) => (
                        <li
                          key={i}
                          className="flex items-baseline justify-between gap-3 text-[16px]"
                        >
                          <span className="text-apple-gray-900">
                            {t.fromName} <span aria-hidden="true">→</span> {t.toName}
                          </span>
                          <span className="font-bold text-teal-800 tabular-nums">
                            {money(t.amount)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-[15px] text-apple-gray-600">
                      {result.total > 0
                        ? "大家都付清了，不用再轉帳。"
                        : "先在左邊加費用，這裡會算誰給誰多少。"}
                    </p>
                  )}
                </div>
              </>
            )}
          </section>

          <div className="grid grid-cols-3 gap-2 mt-5">
            <button
              type="button"
              onClick={() => copyText(shareUrl, "link")}
              className="min-h-[52px] rounded-md bg-teal-700 hover:bg-teal-800 text-white text-[15px] font-semibold inline-flex items-center justify-center gap-1.5 px-2"
            >
              <Icon name="share" size={18} />
              {copyState === "link" ? "已複製" : "複製連結"}
            </button>
            <a
              href={lineShareUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackShare("line")}
              className="min-h-[52px] rounded-md border border-teal-700 text-teal-800 bg-white text-[15px] font-semibold inline-flex items-center justify-center gap-1.5 px-2 active:bg-teal-50"
            >
              <Icon name="chat" size={18} />
              傳到 LINE
            </a>
            <button
              type="button"
              onClick={() => copyText(splitText, "text")}
              className="min-h-[52px] rounded-md border border-teal-700 text-teal-800 bg-white text-[15px] font-semibold inline-flex items-center justify-center gap-1.5 px-2 active:bg-teal-50"
            >
              <Icon name="clipboard" size={18} />
              {copyState === "text" ? "已複製" : "複製文字"}
            </button>
          </div>
          {copyState === "failed" && (
            <p className="text-[14px] text-red-700 mt-2">
              複製被瀏覽器擋下了，改用「傳到 LINE」，或直接複製網址列的連結。
            </p>
          )}
          <div className="grid grid-cols-2 gap-2 mt-3">
            <button
              type="button"
              onClick={() => copyText(monthlySummary, "summary")}
              className="min-h-[52px] rounded-md border border-teal-700 text-teal-800 bg-white text-[15px] font-semibold inline-flex items-center justify-center gap-1.5 px-2 active:bg-teal-50"
            >
              <Icon name="clipboard" size={18} />
              {copyState === "summary" ? "已複製" : "複製本月摘要"}
            </button>
            <button
              type="button"
              onClick={saveToHistory}
              disabled={!result.percentValid || result.total <= 0}
              className="min-h-[52px] rounded-md border border-apple-gray-300 text-apple-gray-700 bg-white text-[15px] font-semibold px-2 active:bg-teal-50 disabled:opacity-40"
            >
              {savedNote ? "已存入歷史" : "存入每月歷史"}
            </button>
          </div>
          <p className="text-[13px] text-apple-gray-500 mt-3 leading-relaxed">
            連結裡帶著完整明細，家人打開就看到同一份；誰改了就再傳新連結回群組，
            以最新連結為準。資料只存在連結和這台裝置，沒有上傳、不用註冊。
          </p>
        </div>
      </div>

      {/* 手機底部固定列：金額和傳 LINE 隨時在手邊，不用捲回結算區 */}
      <div className="fixed bottom-0 inset-x-0 z-40 lg:hidden print:hidden bg-white/95 backdrop-blur border-t border-apple-gray-300 px-4 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
        <div className="flex items-center gap-3 max-w-xl mx-auto">
          <div className="min-w-0">
            <div className="text-[12px] text-apple-gray-500 leading-tight">
              {result.percentValid && result.members.length > 0 && result.members.every((m) => m.share === result.members[0].share)
                ? "每人每月出"
                : "這個月總共"}
            </div>
            <div className="text-[20px] leading-tight font-bold text-teal-700 tabular-nums">
              {money(result.percentValid && result.members.length > 0 && result.members.every((m) => m.share === result.members[0].share) ? result.members[0].share : result.total)}
            </div>
          </div>
          <a
            href={lineShareUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackShare("line")}
            className="ml-auto shrink-0 min-h-[48px] px-5 rounded-md bg-teal-700 text-white text-[15px] font-semibold inline-flex items-center justify-center gap-1.5"
          >
            <Icon name="chat" size={18} />
            傳到 LINE
          </a>
        </div>
      </div>
      <div className="h-24 lg:hidden print:hidden" aria-hidden="true" />

      {/* ===== 持續餘額：每月歷史 ===== */}
      {history.length > 0 && (
        <section aria-label="每月結算歷史" className="mt-14">
          <h2 className="text-[18px] font-bold text-apple-gray-900 mb-1">每月歷史與累計餘額</h2>
          <p className="text-[14px] text-apple-gray-500 mb-3">
            存過的月份都在這台裝置裡。累計多付的人，下個月少出一點就平衡了。
          </p>
          <div className="max-w-xl">
            {cumulative.map((c) => (
              <div key={c.name} className="flex items-baseline justify-between gap-3 py-2.5 border-b border-hairline">
                <span className="text-[15px] font-semibold text-apple-gray-900">{c.name}</span>
                <span className={`text-[15px] font-bold tabular-nums ${c.balance > 0 ? "text-teal-700" : c.balance < 0 ? "text-red-700" : "text-apple-gray-500"}`}>
                  {c.balance > 0 ? `累計多付 ${money(c.balance)}` : c.balance < 0 ? `累計少付 ${money(-c.balance)}` : "累計剛好平衡"}
                </span>
              </div>
            ))}
          </div>
          <div className="max-w-xl mt-4">
            {history.map((h) => (
              <div key={h.month} className="py-3 border-b border-hairline">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-[15px] font-semibold text-apple-gray-900">{formatSplitMonth(h.month)}</span>
                  <span className="text-[15px] font-bold tabular-nums">總共 {money(h.total)}</span>
                </div>
                <p className="text-[13px] text-apple-gray-500 mt-0.5">
                  {h.members.map((m) => `${m.name}應攤 ${money(m.share)}`).join("・")}
                  {h.transfers.length > 0 &&
                    `；${h.transfers.map((tr) => `${tr.fromName}給${tr.toName} ${money(tr.amount)}`).join("、")}`}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
