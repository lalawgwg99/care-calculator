"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import Icon from "@/components/Icon";
import { SITE_URL } from "@/lib/site";

declare global {
  interface Window { gtag?: (...args: unknown[]) => void; }
}
import {
  calculateCareBudget,
  getCMSLevelName,
  getIncomeStatusName,
  type CMSLevel,
  type IncomeStatus,
} from "@/lib/careLogic";
import { ASSISTIVE_DEVICE_GROUPS, getRespiteYearlyQuota, POLICY_VERSION } from "@/lib/policyData";
import {
  buildDischargeTimeline,
  defaultDischargeDate,
  DISCHARGE_DISCLAIMER,
  DISCHARGE_DOCS,
  DISCHARGE_SOURCES,
  formatDateZh,
  isPastDay,
  loadDischargeState,
  parseLocalDate,
  PHASE_LABELS,
  resolveDischargeDate,
  saveDischargeState,
  type DischargePhase,
} from "@/lib/dischargePlan";

const PHASE_ORDER: DischargePhase[] = ["before", "day", "after"];

const fmt = (n: number) => Math.round(n).toLocaleString("zh-TW");

export default function CareReport() {
  const [elderName, setElderName] = useState("");
  // 同步修復（2026-11-05）：出院日期解析順序為 ?discharge= 參數 ＞ 待辦頁
  // 已存日期 ＞ 預設；勾選狀態與待辦頁共用同一份 localStorage 紀錄。四個
  // 狀態一律用 lazy initializer 直接讀，首次 render 就正確，不經 useEffect
  // 修正（舊版首次載入一定先看到未勾選／預設日期）。寫回 effect 讓在報告
  // 書頁勾的／改的日期也帶回待辦頁（雙向同步）。
  const [dischargeDate, setDischargeDate] = useState(() => {
    if (typeof window === "undefined") return defaultDischargeDate();
    const param = new URLSearchParams(window.location.search).get("discharge");
    return resolveDischargeDate(param, loadDischargeState()?.dischargeDate);
  });
  // 分享連結帶入的參數（家人點開看到同一份報告書）：?cms=&income=&plan=
  const [cmsLevel, setCmsLevel] = useState<CMSLevel | null>(() => {
    if (typeof window === "undefined") return null;
    const n = Number(new URLSearchParams(window.location.search).get("cms"));
    return n >= 1 && n <= 8 ? (n as CMSLevel) : null;
  });
  const [incomeStatus, setIncomeStatus] = useState<IncomeStatus>(() => {
    if (typeof window === "undefined") return "general";
    const v = new URLSearchParams(window.location.search).get("income");
    return v === "mid-low" || v === "low" ? v : "general";
  });
  const [carePlan, setCarePlan] = useState<"home" | "institution" | "undecided">(() => {
    if (typeof window === "undefined") return "undecided";
    const v = new URLSearchParams(window.location.search).get("plan");
    return v === "home" || v === "institution" ? v : "undecided";
  });
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");
  const [facilityFee, setFacilityFee] = useState(45000);
  const [facilityExtras, setFacilityExtras] = useState(2000);
  const [homeConsumables, setHomeConsumables] = useState(3000);
  const [leaveDays, setLeaveDays] = useState(0);
  const [dailyWage, setDailyWage] = useState(1500);
  const [checked, setChecked] = useState<Set<string>>(() => new Set(loadDischargeState()?.checked ?? []));
  const [docsChecked, setDocsChecked] = useState<Set<string>>(() => new Set(loadDischargeState()?.docsChecked ?? []));
  const [generatedAt] = useState(() => new Date());

  useEffect(() => {
    saveDischargeState({ dischargeDate, checked: [...checked], docsChecked: [...docsChecked] });
  }, [dischargeDate, checked, docsChecked]);

  const discharge = parseLocalDate(dischargeDate);
  const pastDischarge = discharge ? isPastDay(discharge) : false;
  const timeline = useMemo(() => (discharge ? buildDischargeTimeline(discharge) : []), [discharge]);

  const home = useMemo(
    () => (cmsLevel ? calculateCareBudget(cmsLevel, incomeStatus, "home-care", { transportRegion: "region1" }) : null),
    [cmsLevel, incomeStatus]
  );
  const institution = useMemo(
    () => (cmsLevel ? calculateCareBudget(cmsLevel, incomeStatus, "institution", {}) : null),
    [cmsLevel, incomeStatus]
  );

  const leaveCost = leaveDays * dailyWage;
  const homeTotal = home ? home.outOfPocketMonthly + homeConsumables + leaveCost : null;
  const subsidyApplied = institution ? Math.min(institution.totalSubsidyMonthly, facilityFee) : 0;
  const facilityTotal = institution ? Math.max(0, facilityFee - subsidyApplied) + facilityExtras : null;
  const diff = homeTotal !== null && facilityTotal !== null ? homeTotal - facilityTotal : null;

  const toggle = (id: string) =>
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const toggleDoc = (label: string) =>
    setDocsChecked((prev) => {
      const next = new Set(prev);
      if (next.has(label)) next.delete(label);
      else next.add(label);
      return next;
    });

  const handlePrint = () => window.print();

  // 分享連結帶目前填的狀況，家人點開就是同一份報告書
  const shareParams = new URLSearchParams({ discharge: dischargeDate });
  if (cmsLevel) shareParams.set("cms", String(cmsLevel));
  if (incomeStatus !== "general") shareParams.set("income", incomeStatus);
  if (carePlan !== "undecided") shareParams.set("plan", carePlan);
  const shareUrl = `${SITE_URL}/tools/care-report?${shareParams.toString()}`;
  const shareText =
    cmsLevel && homeTotal !== null && facilityTotal !== null
      ? `這是我們家的照顧報告書${discharge ? `：預計 ${formatDateZh(discharge)} 出院` : ""}，CMS ${cmsLevel} 級，在宅每月自付約 $${fmt(homeTotal)}、住機構約 $${fmt(facilityTotal)}。點開看待辦時程和應備文件，一起討論怎麼安排：${shareUrl}`
      : `這是我們家的照顧報告書${discharge ? `：預計 ${formatDateZh(discharge)} 出院` : ""}，裡面有出院待辦時程和應備文件清單。點開一起看：${shareUrl}`;

  const handleCopyLink = async () => {
    window.gtag?.("event", "report_shared", { method: "clipboard", care_type: "care-report" });
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopyState("copied");
    } catch {
      // iPhone Safari 等環境 clipboard 可能被擋，退回舊式複製
      try {
        const ta = document.createElement("textarea");
        ta.value = shareUrl;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand("copy");
        document.body.removeChild(ta);
        setCopyState(ok ? "copied" : "failed");
      } catch {
        setCopyState("failed");
      }
    }
    setTimeout(() => setCopyState("idle"), 3000);
  };

  const carePlanLabel = carePlan === "home" ? "在宅照顧" : carePlan === "institution" ? "住宿式機構" : "尚未決定";
  const respiteYearly = cmsLevel ? getRespiteYearlyQuota(cmsLevel) : 0;

  return (
    <div className="space-y-5">

      {/* 輸入區（螢幕專用，不列印） */}
      <section className="bg-white rounded-[14px] shadow-apple border border-apple-gray-200/60 p-5 print:hidden">
        <h2 className="font-bold text-[16px] text-apple-gray-900 mb-4">先填長輩的狀況，下面自動幫你算</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <label className="block">
            <span className="text-[13px] text-apple-gray-600">長輩稱呼（選填，只顯示在報告書上）</span>
            <input
              type="text"
              value={elderName}
              onChange={(e) => setElderName(e.target.value)}
              placeholder="例如：阿嬤、爸爸"
              className="mt-1 w-full rounded-lg border border-apple-gray-200 px-3 py-2 text-[15px] text-apple-gray-900 focus:outline-none focus:ring-2 focus:ring-teal-500/40"
            />
          </label>
          <label className="block">
            <span className="text-[13px] text-apple-gray-600">預計出院日期</span>
            <input
              type="date"
              value={dischargeDate}
              onChange={(e) => e.target.value && setDischargeDate(e.target.value)}
              className="mt-1 w-full rounded-lg border border-apple-gray-200 px-3 py-2 text-[15px] text-apple-gray-900 focus:outline-none focus:ring-2 focus:ring-teal-500/40"
            />
          </label>
          <div>
            <div className="text-[13px] text-apple-gray-600 mb-2">
              失能等級 CMS（數字越大，需要人幫忙越多）{cmsLevel ? `：${cmsLevel} 級・${getCMSLevelName(cmsLevel)}` : "（未選）"}
            </div>
            <div className="grid grid-cols-8 gap-1.5">
              {([1, 2, 3, 4, 5, 6, 7, 8] as CMSLevel[]).map((lv) => (
                <button
                  key={lv}
                  onClick={() => setCmsLevel(lv)}
                  className={`py-2 rounded-lg text-[14px] font-semibold transition-colors ${
                    cmsLevel === lv ? "bg-teal-600 text-white" : "bg-apple-gray-100 text-apple-gray-600 hover:bg-apple-gray-200"
                  }`}
                >
                  {lv}
                </button>
              ))}
            </div>
            <p className="mt-2 text-[12px] text-apple-gray-400">還不知道幾級？先回首頁回答 3 個問題估一下。或打 1966，請照管中心（負責評估和核定補助的單位）到家裡評。</p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <label className="block">
              <span className="text-[13px] text-apple-gray-600">收入身分</span>
              <select
                value={incomeStatus}
                onChange={(e) => setIncomeStatus(e.target.value as IncomeStatus)}
                className="mt-1 w-full rounded-lg border border-apple-gray-200 px-3 py-2 text-[15px] text-apple-gray-900 focus:outline-none focus:ring-2 focus:ring-teal-500/40"
              >
                <option value="general">第三類（一般戶）</option>
                <option value="mid-low">第二類（中低老人津貼／身障生活補助）</option>
                <option value="low">第一類（列冊低收、中低收）</option>
              </select>
            </label>
            <label className="block">
              <span className="text-[13px] text-apple-gray-600">目前傾向</span>
              <select
                value={carePlan}
                onChange={(e) => setCarePlan(e.target.value as "home" | "institution" | "undecided")}
                className="mt-1 w-full rounded-lg border border-apple-gray-200 px-3 py-2 text-[15px] text-apple-gray-900 focus:outline-none focus:ring-2 focus:ring-teal-500/40"
              >
                <option value="undecided">尚未決定</option>
                <option value="home">在宅照顧</option>
                <option value="institution">住宿式機構</option>
              </select>
            </label>
          </div>
          <p className="mt-2 text-[12px] text-apple-gray-400 leading-relaxed">
            先講清楚：部分負擔就是你自己要出的那份。列冊中低收入戶算第一類，這份不用出。第二類是領中低收入老人津貼或身障生活補助的人，自己出 5%。
          </p>
          <label className="block">
            <span className="text-[13px] text-apple-gray-600">機構月費（可依實際報價修改）</span>
            <div className="mt-1 flex items-center gap-1">
              <span className="text-apple-gray-400 text-[13px]">$</span>
              <input
                type="number"
                min={0}
                value={facilityFee}
                onChange={(e) => setFacilityFee(Math.max(0, Number(e.target.value) || 0))}
                className="w-full rounded-lg border border-apple-gray-200 px-3 py-2 text-[15px] text-apple-gray-900 focus:outline-none focus:ring-2 focus:ring-teal-500/40"
              />
              <span className="text-apple-gray-400 text-[13px] shrink-0">/月</span>
            </div>
            <span className="block mt-1 text-[12px] text-apple-gray-400">預設 $45,000 是平均參考值，可改成實際報價</span>
          </label>
          <label className="block">
            <span className="text-[13px] text-apple-gray-600">在宅耗材費（尿布、看護墊等，可修改）</span>
            <div className="mt-1 flex items-center gap-1">
              <span className="text-apple-gray-400 text-[13px]">$</span>
              <input
                type="number"
                min={0}
                value={homeConsumables}
                onChange={(e) => setHomeConsumables(Math.max(0, Number(e.target.value) || 0))}
                className="w-full rounded-lg border border-apple-gray-200 px-3 py-2 text-[15px] text-apple-gray-900 focus:outline-none focus:ring-2 focus:ring-teal-500/40"
              />
              <span className="text-apple-gray-400 text-[13px] shrink-0">/月</span>
            </div>
            <span className="block mt-1 text-[12px] text-apple-gray-400">沒有官方標準金額，預設 $3,000 只是估算，可改</span>
          </label>
          <div className="grid grid-cols-2 gap-4">
            <label className="block">
              <span className="text-[13px] text-apple-gray-600">家人每月請假天數</span>
              <input
                type="number"
                min={0}
                max={31}
                value={leaveDays}
                onChange={(e) => setLeaveDays(Math.max(0, Math.min(31, Math.floor(Number(e.target.value) || 0))))}
                className="mt-1 w-full rounded-lg border border-apple-gray-200 px-3 py-2 text-[15px] text-apple-gray-900 focus:outline-none focus:ring-2 focus:ring-teal-500/40"
              />
              <span className="block mt-1 text-[12px] text-apple-gray-400">陪同就醫或照顧空窗時，請假的成本</span>
            </label>
            <label className="block">
              <span className="text-[13px] text-apple-gray-600">請假一天的薪資損失</span>
              <div className="mt-1 flex items-center gap-1">
                <span className="text-apple-gray-400 text-[13px]">$</span>
                <input
                  type="number"
                  min={0}
                  value={dailyWage}
                  onChange={(e) => setDailyWage(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full rounded-lg border border-apple-gray-200 px-3 py-2 text-[15px] text-apple-gray-900 focus:outline-none focus:ring-2 focus:ring-teal-500/40"
                />
              </div>
              <span className="block mt-1 text-[12px] text-apple-gray-400">預設 $1,500，可依實際日薪修改</span>
            </label>
          </div>
        </div>
        {!discharge && (
          <p className="mt-4 rounded-[10px] bg-red-50 border border-red-200 px-3 py-2 text-[13px] text-red-800 leading-relaxed">
            出院日期無效（年份須為 100–9999 年），請重新選擇日期；下方待辦時程暫不顯示。
          </p>
        )}
        {discharge && pastDischarge && (
          <p className="mt-4 rounded-[10px] bg-amber-50 border border-amber-200 px-3 py-2 text-[13px] text-amber-900 leading-relaxed">
            提醒：預計出院日 {formatDateZh(discharge)} 已過去，以下待辦時程僅供回顧；若日期有誤請重新選擇。
          </p>
        )}
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white font-semibold text-[14px] px-5 py-2.5 rounded-full transition-colors"
          >
            <Icon name="printer" size={16} />
            列印／下載 PDF
          </button>
          <span className="text-[12px] text-apple-gray-500">在列印視窗選「另存為 PDF」就能存檔。</span>
        </div>
      </section>

      {/* ===== 報告書本體（列印範圍） ===== */}
      <div className="bg-white rounded-[14px] shadow-apple border border-apple-gray-200/60 p-5 sm:p-7 print:shadow-none print:border-0 print:p-0">
        <div className="text-center border-b border-apple-gray-200 pb-4">
          <div className="text-[13px] font-semibold text-teal-700">CarePilot 長照領航員</div>
          <h2 className="text-[22px] font-bold text-apple-gray-900 mt-1">
            {elderName ? `${elderName}的照顧報告書` : "照顧報告書"}
          </h2>
          <p className="text-[13px] text-apple-gray-500 mt-1">
            產生日期 {formatDateZh(generatedAt)}
            {discharge ? `・預計出院 ${formatDateZh(discharge)}` : ""}
            {cmsLevel ? `・CMS ${cmsLevel} 級（${getCMSLevelName(cmsLevel)}）・${getIncomeStatusName(incomeStatus)}` : "・CMS 等級未評估"}
            {`・目前傾向：${carePlanLabel}`}
          </p>
        </div>

        {/* 一、待辦時程 */}
        {!discharge && (
          <p className="mt-5 rounded-[10px] bg-red-50 border border-red-200 px-3 py-2 text-[13px] text-red-800 leading-relaxed">
            出院日期無效，請重新選擇日期；待辦時程暫不顯示。
          </p>
        )}
        {discharge && pastDischarge && (
          <p className="mt-5 rounded-[10px] bg-amber-50 border border-amber-200 px-3 py-2 text-[13px] text-amber-900 leading-relaxed">
            提醒：預計出院日 {formatDateZh(discharge)} 已過去，以下待辦時程僅供回顧。
          </p>
        )}
        <section className="mt-5">
          <h3 className="font-bold text-[16px] text-apple-gray-900">一、出院前後要辦的事</h3>
          {PHASE_ORDER.map((phase) => {
            const tasks = timeline.filter((t) => t.phase === phase);
            if (tasks.length === 0) return null;
            return (
              <div key={phase} className="mt-3">
                <div className="text-[13px] font-semibold text-teal-700">{PHASE_LABELS[phase]}</div>
                <ul className="mt-1.5 space-y-2">
                  {tasks.map((task) => {
                    const done = checked.has(task.id);
                    return (
                      <li key={task.id} className="flex items-start gap-2.5 text-[13px] leading-relaxed">
                        <input
                          type="checkbox"
                          checked={done}
                          onChange={() => toggle(task.id)}
                          className="mt-0.5 accent-teal-600 w-4 h-4 shrink-0 print:hidden"
                        />
                        <span className="hidden print:inline shrink-0 w-4 text-center">{done ? "☑" : "☐"}</span>
                        <span>
                          <strong className="text-apple-gray-900 tabular-nums">{formatDateZh(task.date)}</strong>{" "}
                          <span className={done ? "line-through text-apple-gray-400" : "text-apple-gray-800"}>{task.title}</span>
                          <span className="block text-apple-gray-500">{task.detail}</span>
                          {task.contact && <span className="block text-teal-700 text-[12px]">聯絡：{task.contact}</span>}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </section>

        {/* 二、成本對照表 */}
        <section className="mt-6">
          <h3 className="font-bold text-[16px] text-apple-gray-900">二、住家裡還是住機構，每月各花多少</h3>
          {cmsLevel === null || home === null || institution === null || homeTotal === null || facilityTotal === null || diff === null ? (
            <p className="mt-2 text-[13px] text-apple-gray-500 leading-relaxed">
              先在上面選 CMS 等級，這裡才會算給你看。
            </p>
          ) : (
            <>
              <table className="mt-3 w-full text-[13px] border-collapse">
                <thead>
                  <tr className="border-b-2 border-apple-gray-200 text-left">
                    <th className="py-2 pr-2 font-semibold text-apple-gray-900">項目</th>
                    <th className="py-2 pr-2 font-semibold text-teal-700 text-right">在宅（每月）</th>
                    <th className="py-2 font-semibold text-indigo-700 text-right">機構（每月）</th>
                  </tr>
                </thead>
                <tbody className="text-apple-gray-700">
                  <tr className="border-b border-apple-gray-100">
                    <td className="py-2 pr-2">長照服務你自己出的那份</td>
                    <td className="py-2 pr-2 text-right tabular-nums">${fmt(home.outOfPocketMonthly)}</td>
                    <td className="py-2 text-right tabular-nums">—</td>
                  </tr>
                  <tr className="border-b border-apple-gray-100">
                    <td className="py-2 pr-2">機構月費（已扣補助 ${fmt(subsidyApplied)}）</td>
                    <td className="py-2 pr-2 text-right tabular-nums">—</td>
                    <td className="py-2 text-right tabular-nums">${fmt(Math.max(0, facilityFee - subsidyApplied))}</td>
                  </tr>
                  <tr className="border-b border-apple-gray-100">
                    <td className="py-2 pr-2">尿布等耗材／另外要付的</td>
                    <td className="py-2 pr-2 text-right tabular-nums">${fmt(homeConsumables)}</td>
                    <td className="py-2 text-right tabular-nums">${fmt(facilityExtras)}</td>
                  </tr>
                  <tr className="border-b border-apple-gray-100">
                    <td className="py-2 pr-2">家人請假成本（{leaveDays} 天 × ${fmt(dailyWage)}）</td>
                    <td className="py-2 pr-2 text-right tabular-nums">${fmt(leaveCost)}</td>
                    <td className="py-2 text-right tabular-nums">—</td>
                  </tr>
                  <tr className="border-b-2 border-apple-gray-200 font-bold text-apple-gray-900">
                    <td className="py-2 pr-2">每月自己總共要出</td>
                    <td className="py-2 pr-2 text-right tabular-nums">${fmt(homeTotal)}</td>
                    <td className="py-2 text-right tabular-nums">${fmt(facilityTotal)}</td>
                  </tr>
                </tbody>
              </table>
              <p className="mt-2 text-[13px] text-apple-gray-700">
                {diff > 0 ? `機構每月較省 $${fmt(diff)}（每年約 $${fmt(diff * 12)}）` : diff < 0 ? `在宅每月較省 $${fmt(Math.abs(diff))}（每年約 $${fmt(Math.abs(diff) * 12)}）` : "兩邊每月自己出的錢一樣"}
                。政府另補助在宅長照服務約 ${fmt(home.totalSubsidyMonthly)}/月。
              </p>
              <ul className="mt-2 space-y-1 text-[12px] text-apple-gray-500 leading-relaxed list-disc pl-5">
                {respiteYearly > 0 && <li>喘息服務是讓照顧的家人休息、換別人來顧幾天的服務。每年額度 ${fmt(respiteYearly)}（CMS {cmsLevel} 級），沒有算進上面月費。</li>}
                <li>
                  輔具（輪椅、扶手這類）和居家無障礙改善，每 3 年額度 ${fmt(ASSISTIVE_DEVICE_GROUPS.group1.threeYearQuota)}（第一組）／
                  ${fmt(ASSISTIVE_DEVICE_GROUPS.group2.threeYearQuota)}（第二組），以核定為準，未併入上表月費。
                </li>
                <li>機構補助一年分 2 次撥，是事後才給的錢。上面先攤到每月方便你比，實際入帳時間要留意。</li>
                <li>住家裡的算法，是假設額度全部用滿。實際用多少付多少，最後以照管中心核定的計畫和機構契約為準。</li>
              </ul>
            </>
          )}
        </section>

        {/* 三、應備文件 */}
        <section className="mt-6">
          <h3 className="font-bold text-[16px] text-apple-gray-900">三、要帶的文件</h3>
          <ul className="mt-2 space-y-1.5">
            {DISCHARGE_DOCS.map((doc) => {
              const done = docsChecked.has(doc.label);
              return (
                <li key={doc.label} className="flex items-start gap-2.5 text-[13px] leading-relaxed">
                  <input
                    type="checkbox"
                    checked={done}
                    onChange={() => toggleDoc(doc.label)}
                    className="mt-0.5 accent-teal-600 w-4 h-4 shrink-0 print:hidden"
                  />
                  <span className="hidden print:inline shrink-0 w-4 text-center">{done ? "☑" : "☐"}</span>
                  <span>
                    <span className={done ? "line-through text-apple-gray-400" : "text-apple-gray-800"}>
                      {doc.label}
                      <span className="ml-2 text-[11px] font-semibold text-apple-gray-500">（{doc.required}）</span>
                    </span>
                    <span className="block text-apple-gray-500">{doc.detail}</span>
                  </span>
                </li>
              );
            })}
          </ul>
        </section>

        {/* 免責與來源 */}
        <section className="mt-6 border-t border-apple-gray-200 pt-4">
          <h3 className="font-bold text-[14px] text-apple-gray-900">先講清楚</h3>
          <p className="mt-1.5 text-[12px] text-apple-gray-500 leading-relaxed">{DISCHARGE_DISCLAIMER}</p>
          <p className="mt-1.5 text-[12px] text-apple-gray-500 leading-relaxed">
            這份報告書是幫你整理和試算，不是醫療建議。你填的資料只存在你的瀏覽器，不會上傳。金額和政策以衛福部最新公告為準
            （政策資料版本 {POLICY_VERSION}）。出院後怎麼接長照，看{" "}
            <a href={DISCHARGE_SOURCES.dischargePlan} target="_blank" rel="noopener noreferrer" className="text-teal-700 underline">
              1966 長照專區
            </a>
            ，或打 1966。
          </p>
        </section>
      </div>

      {/* 傳給家人（螢幕專用，不列印） */}
      <section className="mt-8 print:hidden">
        <h3 className="font-bold text-[18px] text-apple-gray-900">傳給家人一起看</h3>
        <p className="mt-1 text-[14px] text-apple-gray-500 leading-relaxed">
          長照怎麼安排，通常是全家一起決定。把這份報告書傳到家族 LINE 群，家人點開就是同一份，不用重新填。
        </p>
        <div className="mt-4 flex flex-col sm:flex-row gap-3">
          <a
            href={`https://social-plugins.line.me/lineit/share?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareText)}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => window.gtag?.("event", "report_shared", { method: "line", care_type: "care-report" })}
            className="flex-1 inline-flex items-center justify-center gap-2.5 min-h-[52px] px-7 bg-[#06C755] hover:bg-[#05b34c] text-white text-[16px] font-semibold rounded-full transition-colors"
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <path d="M19.365 9.89c.50 0 .906.406.906.906s-.406.907-.906.907H17.78v1.047h1.585c.5 0 .906.406.906.907s-.406.906-.906.906H16.875a.906.906 0 0 1-.906-.906V9.89c0-.5.406-.906.906-.906h2.49zm-5.023 0c.5 0 .906.406.906.906v3.767a.906.906 0 0 1-1.812 0V9.89c0-.5.406-.906.906-.906zm-2.1 0c.5 0 .906.406.906.906v2.338l-1.835-2.867a.906.906 0 0 0-.78-.44.906.906 0 0 0-.906.906v3.767a.906.906 0 0 0 1.812 0v-2.328l1.835 2.867c.164.25.44.4.734.4h.027a.906.906 0 0 0 .906-.906V9.89a.906.906 0 0 0-.7-.882zm-4.53.906v3.767a.906.906 0 0 1-.905.906H5.22a.906.906 0 0 1 0-1.812h1.582V9.89a.906.906 0 0 1 1.812 0zM12 2C6.477 2 2 6.145 2 11.25c0 4.57 3.67 8.385 8.647 9.107.336.072.793.22.909.506.104.26.068.668.033.93l-.147.882c-.045.26-.207 1.02.894.556 1.1-.463 5.938-3.497 8.1-5.99C21.683 15.294 22 13.323 22 11.25 22 6.145 17.523 2 12 2z"/>
            </svg>
            傳到 LINE 給家人
          </a>
          <button
            onClick={handleCopyLink}
            className="flex-1 inline-flex items-center justify-center gap-2 min-h-[52px] px-7 bg-teal-600 hover:bg-teal-700 text-white text-[16px] font-semibold rounded-full transition-colors"
          >
            <Icon name="share" size={17} />
            {copyState === "copied" ? "連結已複製" : "複製連結"}
          </button>
        </div>
        {copyState === "failed" && (
          <p className="mt-3 text-[14px] text-red-700 leading-relaxed">
            複製失敗，請長按瀏覽器網址列手動複製，或直接用上面的 LINE 按鈕傳送。
          </p>
        )}
      </section>

      {/* 相關工具 */}
      <section className="mt-5 grid sm:grid-cols-2 gap-3 print:hidden">
        <Link href="https://taicalc.com/care/home-vs-institution" className="bg-white rounded-[14px] shadow-apple border border-apple-gray-200/60 p-4 hover:shadow-apple-hover transition-shadow">
          <div className="font-semibold text-[14px] text-apple-gray-900">在宅 vs 機構總成本比較</div>
          <div className="text-[12px] text-apple-gray-500 mt-1">改耗材、請假天數、機構月費，再細算兩邊每月自己要出多少</div>
        </Link>
      </section>
    </div>
  );
}
