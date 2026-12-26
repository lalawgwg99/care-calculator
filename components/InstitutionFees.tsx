"use client";

import { useMemo, useState } from "react";
import {
  ASK_CHECKLIST,
  COUNTY_FEE_RANGES,
  FEE_COMPONENTS,
  INSTITUTION_SUBSIDY_MONTHLY,
  NURSING_CAPS,
  UNCHECKED_CITIES,
  nursingRangeMedian,
} from "@/lib/institutionFees";

const fmt = (n: number) => n.toLocaleString("zh-TW");
const range = (r: [number, number] | null) =>
  r === null ? "未公開" : r[0] === r[1] ? fmt(r[0]) : `${fmt(r[0])}–${fmt(r[1])}`;

export default function InstitutionFees() {
  const [city, setCity] = useState("全部縣市");
  const mid = useMemo(() => nursingRangeMedian(), []);
  const rows = COUNTY_FEE_RANGES.filter((r) => city === "全部縣市" || r.city === city);
  const caps = NURSING_CAPS.filter((c) => city === "全部縣市" || c.city === city);

  return (
    <div>
      <section aria-label="行情總覽">
        <p className="text-[13px] font-semibold text-teal-800">
          全台 22 縣市養護型核定區間中點・中位數
        </p>
        <p className="mt-1 text-[44px] leading-none font-bold text-apple-gray-900">
          ${fmt(mid)}
          <span className="text-[16px] font-semibold text-apple-gray-500"> /月上下抓預算</span>
        </p>
        <p className="mt-3 text-[15px] leading-relaxed text-apple-gray-700 max-w-2xl">
          扣掉住宿機構補助每月 {fmt(INSTITUTION_SUBSIDY_MONTHLY)} 元，每月自己出約{" "}
          <strong>${fmt(Math.max(mid - INSTITUTION_SUBSIDY_MONTHLY, 0))}</strong>，
          尿布、耗材、管路照護通常另外算。機構不公開個別價格的很多，
          先用縣市標準抓預算，再照下面清單打電話問清楚。
        </p>
        <p className="mt-1 text-[13px] text-apple-gray-500 max-w-2xl">
          假設：以社家署 115 年 6 月各縣市養護型核定區間的中點取中位數，是抓預算的參考，
          不是市場平均價；補助以長照需要等級第 4 級以上或中度以上身心障礙、每月上限計。
        </p>
      </section>

      <section className="mt-10" aria-label="縣市篩選">
        <label className="block text-[14px] font-semibold text-apple-gray-900 mb-2" htmlFor="fee-city">
          看你家縣市
        </label>
        <select
          id="fee-city"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          className="min-h-[48px] px-3 text-[15px] border border-apple-gray-300 bg-white text-apple-gray-900"
        >
          <option>全部縣市</option>
          {COUNTY_FEE_RANGES.map((r) => (
            <option key={r.city}>{r.city}</option>
          ))}
        </select>
      </section>

      <section className="mt-8" aria-label="縣市核定收費區間">
        <h2 className="text-[20px] font-bold text-apple-gray-900 mb-2">
          老人福利機構核定收費區間（元／月）
        </h2>
        <p className="text-[14px] text-apple-gray-600 leading-relaxed max-w-3xl mb-4">
          衛福部社會及家庭署彙整各縣市政府核定標準（115 年 6 月版）。
          是核定的最低到最高，不是平均價；「未公開」是原表沒列，不代表沒有機構。
        </p>
        <div className="overflow-x-auto max-w-4xl">
          <table className="w-full text-[14px] text-apple-gray-800">
            <thead>
              <tr className="border-b-2 border-apple-gray-900 text-left">
                <th className="py-2 pr-3 font-bold">縣市</th>
                <th className="py-2 pr-3 font-bold">養護型</th>
                <th className="py-2 pr-3 font-bold">長期照護型</th>
                <th className="py-2 pr-3 font-bold">失智照顧型</th>
                <th className="py-2 font-bold">安養</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.city} className="border-b border-apple-gray-200">
                  <th className="py-2.5 pr-3 text-left font-semibold text-apple-gray-900">{r.city}</th>
                  <td className="py-2.5 pr-3 whitespace-nowrap">{range(r.nursing)}</td>
                  <td className="py-2.5 pr-3 whitespace-nowrap">{range(r.longTerm)}</td>
                  <td className="py-2.5 pr-3 whitespace-nowrap">{range(r.dementia)}</td>
                  <td className="py-2.5 whitespace-nowrap">{range(r.residential)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-[13px] text-apple-gray-500 max-w-3xl leading-relaxed">
          臺北市安養低點 6,094 元、高雄市安養低點 3,550 元是公立機構標準，名額有限。
          新竹縣安養區間高於養護型，依原表照錄。
        </p>
      </section>

      <section className="mt-12" aria-label="護理之家收費上限">
        <h2 className="text-[20px] font-bold text-apple-gray-900 mb-2">
          護理之家／住宿式長照機構官方上限
        </h2>
        <p className="text-[14px] text-apple-gray-600 leading-relaxed max-w-3xl mb-4">
          這類機構收費由縣市衛生局核定、不得超收。查到公告的縣市列在下面；
          {UNCHECKED_CITIES.join("、")}未查到公開的收費基準公告，請洽當地衛生局或打 1966。
        </p>
        <div className="max-w-4xl">
          {caps.map((c) => (
            <article key={c.city} className="border-b border-apple-gray-200 py-4">
              <h3 className="text-[16px] font-bold text-apple-gray-900">{c.city}</h3>
              <p className="mt-1 text-[15px] text-apple-gray-800 leading-relaxed">
                {c.cap ?? "未查到一般護理之家收費基準公告"}
              </p>
              <p className="mt-1 text-[13px] text-apple-gray-500">
                來源：
                <a href={c.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-teal-700 hover:underline underline-offset-4">
                  {c.sourceLabel}
                </a>
                ・查證 {c.checkedAt}
              </p>
            </article>
          ))}
          {caps.length === 0 && (
            <p className="py-4 text-[15px] text-apple-gray-600">
              {city}未查到公開的護理之家收費基準公告，請洽當地衛生局；老人福利機構區間看上表。
            </p>
          )}
        </div>
      </section>

      <section className="mt-12" aria-label="月費組成">
        <h2 className="text-[20px] font-bold text-apple-gray-900 mb-4">月費怎麼組成，哪些常被藏起來</h2>
        <div className="max-w-4xl">
          {FEE_COMPONENTS.map((f) => (
            <div key={f.item} className="border-b border-apple-gray-200 py-3.5">
              <h3 className="text-[15px] font-bold text-apple-gray-900">{f.item}</h3>
              <p className="mt-0.5 text-[14px] text-apple-gray-600 leading-relaxed">{f.note}</p>
            </div>
          ))}
        </div>
        <p className="mt-4 text-[15px] text-apple-gray-700 leading-relaxed max-w-3xl">
          範例：月費 38,000＋尿布耗材 3,000＋鼻胃管 1,500＝每月 42,500，
          扣補助 {fmt(INSTITUTION_SUBSIDY_MONTHLY)} 後自己出 27,500。
          只比月費會被藏起來的項目騙，總額一起比。
        </p>
      </section>

      <section className="mt-12" aria-label="問價清單">
        <h2 className="text-[20px] font-bold text-apple-gray-900 mb-2">打電話問價清單（十項）</h2>
        <p className="text-[14px] text-apple-gray-600 mb-4 max-w-3xl">
          機構月費多半不公開，電話裡逐項問、寫下來，兩三家比完再決定。合約先帶回家看，不要當場簽。
        </p>
        <ol className="max-w-3xl">
          {ASK_CHECKLIST.map((q, i) => (
            <li key={q} className="flex gap-3 border-b border-apple-gray-200 py-3">
              <span className="text-[15px] font-bold text-teal-800 shrink-0">{i + 1}</span>
              <span className="text-[15px] text-apple-gray-800 leading-relaxed">{q}</span>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
