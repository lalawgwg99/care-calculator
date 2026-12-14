"use client";

import Link from "next/link";
import Icon from "@/components/Icon";
import InstitutionSubsidyCalculator from "@/components/InstitutionSubsidyCalculator";

const STEPS = [
  {
    title: "第 1 步：確認資格",
    body: "住民要符合三類資格之一：CMS 第 4 級以上、持有中度以上身心障礙證明，或 112 年 1 月 1 日前已入住的既有住民。還沒評估過，先打 1966 申請評估。",
  },
  {
    title: "第 2 步：備妥文件",
    body: "住民和申請人的身分證、入住契約（只要看得到機構、住民、簽約人、入住期間和簽約日期的部分）、申請人或住民本人存摺、長照等級核定函或身心障礙證明（二擇一）。住民已逝世，另附死亡證明或除戶證明。",
  },
  {
    title: "第 3 步：向機構所在地縣市政府申請",
    body: "向最近一次入住機構所在地的縣市政府申請。受理期間各縣市不同（例如臺中市 115 年度為 9 月 14 日至 12 月 16 日），以當地公告為準，逾期不受理。",
  },
  {
    title: "第 4 步：審核、按月認列、分期撥付",
    body: "縣市政府按實際入住月數認列（當月住滿該月天數一半，算 1 個月；住院達當月半數以上，該月不認列，機構保留床位也一樣），115 年起分 2 期檢核撥付，實際入帳依審核進度。補助最多補到實際自付額。注意：領取住宿補助的月份，不得同時使用長照四包錢服務（含喘息）；115 年度申請受理至 12 月 16 日。有疑問打 1966 或問各縣市服務窗口。",
  },
];

export default function InstitutionSubsidyPage() {
  return (
    <main className="max-w-4xl lg:max-w-6xl mx-auto px-4 py-10">
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 bg-teal-100 rounded-full px-4 py-2 mb-4">
          <Icon name="coins" size={18} />
          <span className="text-[13px] font-semibold text-teal-800">機構補助試算</span>
        </div>
        <h1 className="text-[30px] font-bold text-apple-gray-900 mb-3">住宿式機構補助試算器</h1>
        <p className="text-[15px] text-apple-gray-500 max-w-2xl mx-auto leading-relaxed">
          選機構類型、資格、月費和認列月數，算 115 年度每年補助多少、每月還要付多少。
        </p>
      </div>

      <section className="bg-amber-50 border border-amber-200 rounded-[14px] p-5 mb-5">
        <h2 className="font-bold text-[15px] text-amber-900 mb-2">算之前先分清：這條錢不看所得</h2>
        <p className="text-[13px] text-amber-800 leading-relaxed">
          這筆補助自 112 年起不看所得：一般戶、中低收入戶、低收入戶金額相同，所以試算不依身分分級。
          中低、低收入戶另有縣市「失能老人機構公費安置費補助」，金額依各縣市規定；同一月份只能擇一領，請洽戶籍地區公所，本頁不硬算。
        </p>
      </section>

      <InstitutionSubsidyCalculator />

      <section className="mt-8 bg-white rounded-[14px] shadow-apple border border-apple-gray-200/60 p-5">
        <h2 className="font-bold text-[16px] text-apple-gray-900 mb-3">申請步驟（115 年度）</h2>
        <div className="space-y-3">
          {STEPS.map((step) => (
            <div key={step.title}>
              <div className="font-semibold text-[14px] text-apple-gray-900">{step.title}</div>
              <p className="text-[13px] text-apple-gray-600 leading-relaxed mt-1">{step.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-8 bg-white rounded-[14px] shadow-apple border border-apple-gray-200/60 p-5">
        <h2 className="font-bold text-[16px] text-apple-gray-900 mb-3">內容依據與免責</h2>
        <p className="text-[12px] text-apple-gray-400 mb-2">以下來源查證日期：2026 年 10 月 29 日。</p>
        <ul className="space-y-2 text-[13px] text-apple-gray-600 leading-relaxed list-disc pl-5">
          <li>衛生福利部長照專區「住宿式服務使用者補助方案」（更新 115-10-01）：自 115 年起每月最高 15,000 元、每年最高 18 萬元，按月認列、分 2 期撥付；自 112 年起每年最高 12 萬元並取消排富規定。</li>
          <li>臺中市政府衛生局「115 年度住宿式服務機構使用者補助方案」申請作業須知（依據衛部顧字第 1151962241 號函）：機構類型、資格、月數認列規則、金額（中、重度失能 15,000 元／月、既有住民 5,000 元／月）、自付額上限、申請文件、受理機關。</li>
          <li>舊制對照：112–114 年為每年最高 12 萬元（中、重度失能）／6 萬元（既有住民），僅供對照；本試算以 115 年度現制計算。</li>
          <li>本站不推薦特定機構。試算金額供參考，最終補助以照管中心／縣市政府核定為準，且最多補到實際自付額。</li>
        </ul>
      </section>

      <section className="mt-8 grid sm:grid-cols-2 gap-3">
        <Link href="https://taicalc.com/care/home-vs-institution" className="bg-white rounded-[14px] shadow-apple border border-apple-gray-200/60 p-4 hover:shadow-apple-hover transition-shadow">
          <div className="font-semibold text-[14px] text-apple-gray-900">在宅 vs 機構總成本比較</div>
          <div className="text-[12px] text-apple-gray-500 mt-1">把補助扣進去，算兩邊每月實際要付多少</div>
        </Link>
        <Link href="https://taicalc.com/blog/institution-vs-home-care-comparison" className="bg-white rounded-[14px] shadow-apple border border-apple-gray-200/60 p-4 hover:shadow-apple-hover transition-shadow">
          <div className="font-semibold text-[14px] text-apple-gray-900">住機構 vs 在家照顧怎麼選</div>
          <div className="text-[12px] text-apple-gray-500 mt-1">費用、照顧人力、生活品質一次比清楚</div>
        </Link>
      </section>
    </main>
  );
}
