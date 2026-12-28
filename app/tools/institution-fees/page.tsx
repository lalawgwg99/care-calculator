import Icon from "@/components/Icon";
import InstitutionFees from "@/components/InstitutionFees";
import type { Metadata } from "next";
import Link from "next/link";
import { absoluteUrl, pageAlternates } from "@/lib/site";
import { faqPageSchema, webApplicationSchema } from "@/lib/structuredData";
import { FEES_CHECKED_AT } from "@/lib/institutionFees";

export const metadata: Metadata = {
  title: "機構月費行情｜各縣市收費標準、補助扣完自付、問價清單",
  description:
    "住機構一個月多少錢？22 縣市老人福利機構核定收費區間、護理之家官方上限、月費組成與常被藏的費用、打電話問價十項清單，補助每月 15,000 扣完自己出多少先算清楚。",
  alternates: pageAlternates("/tools/institution-fees"),
  openGraph: {
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "CarePilot 長照領航員" }],
    title: "機構月費行情 | CarePilot 長照領航員",
    description: "縣市收費標準對照、月費組成、問價清單，補助扣完自付先算清楚。",
    type: "website",
    url: absoluteUrl("/tools/institution-fees"),
  },
};

const FAQS = [
  {
    q: "住機構一個月到底多少錢？",
    a: "沒有全國統一價，收費由縣市政府核定。依衛福部社會及家庭署 115 年 6 月彙整，養護型核定區間臺北市每月 26,000–57,500 元、新北市 20,000–50,000 元、臺中市 18,000–46,000 元、高雄市 22,000–70,000 元。這是核定標準不是平均價，尿布、耗材、管路照護通常另外算，實際以機構揭示收費為準。",
  },
  {
    q: "為什麼這裡不列每家機構的價格？",
    a: "多數機構不公開月費，網路上流傳的個別價格常過期或只寫最低房型，拿來比會誤導。這裡只放政府核定的縣市標準與官方上限，逐筆標來源與查證日期；個別機構請照問價清單打電話確認，把總額寫下來再比。",
  },
  {
    q: "補助 15,000 誰可以領？扣完自己出多少？",
    a: "住在一般護理之家、老人福利機構（安養床除外）、住宿式長照機構的本國籍住民，長照需要等級第 4 級以上或持中度以上身心障礙證明，每月最高 15,000 元、全年最高 18 萬。範例：月費加耗材管路共 42,500，扣補助後每月自己出 27,500。入住後向機構所在縣市政府申請，機構通常可協助送件。",
  },
  {
    q: "月費以外還會被收什麼？",
    a: "常見另計：尿布與看護墊等耗材、鼻胃管與導尿管等管路照護（每管每月上限約 1,500–2,000 元）、特殊營養配方、就醫交通與陪診、住院期間床位保留費。入住前還要繳保證金，常見 1–2 個月月費。問價時把這些全加進總額再比，不要只比月費。",
  },
];

export default function InstitutionFeesPage() {
  const appSchema = webApplicationSchema({
    name: "機構月費行情",
    description:
      "22 縣市老人福利機構核定收費區間、護理之家官方上限、月費組成、問價清單，補助每月 15,000 扣完自付對照。",
    url: absoluteUrl("/tools/institution-fees"),
  });

  return (
    <main className="max-w-4xl lg:max-w-6xl mx-auto px-4 py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqPageSchema(FAQS)) }} />
      <div className="mb-8">
        <div className="inline-flex items-center gap-2 bg-teal-100 rounded-full px-4 py-2 mb-4">
          <Icon name="coins" size={18} />
          <span className="text-[13px] font-semibold text-teal-800">先抓預算，再問價</span>
        </div>
        <h1 className="text-[30px] font-bold text-apple-gray-900 mb-3">機構月費行情</h1>
        <p className="text-[15px] text-apple-gray-500 max-w-2xl leading-relaxed">
          出院前最慌的是「住機構一個月多少」。機構價格多半不公開，
          這裡先給你政府核定的縣市標準抓預算，再給你打電話問價的清單，
          補助每月 15,000 扣完自己出多少，算清楚再簽約。
        </p>
      </div>

      <InstitutionFees />

      <section className="mt-14 max-w-3xl" aria-label="下一步">
        <h2 className="text-[20px] font-bold text-apple-gray-900 mb-2">算完預算，接著做這幾件事</h2>
        <Link href="https://taicalc.com/care/institution-subsidy" className="flex items-center gap-4 min-h-[64px] border-b border-apple-gray-200 group">
          <span className="flex-1 min-w-0">
            <span className="block text-[16px] font-semibold text-apple-gray-900 group-hover:text-teal-700">住宿機構補助試算</span>
            <span className="block text-[13px] text-apple-gray-500">選資格、月費和月數，算每年補助與每月實付</span>
          </span>
          <span className="text-apple-gray-400 text-[20px]" aria-hidden="true">›</span>
        </Link>
        <Link href="/tools/family-split" className="flex items-center gap-4 min-h-[64px] border-b border-apple-gray-200 group">
          <span className="flex-1 min-w-0">
            <span className="block text-[16px] font-semibold text-apple-gray-900 group-hover:text-teal-700">照顧費家人分攤</span>
            <span className="block text-[13px] text-apple-gray-500">機構月費兄弟姊妹怎麼分，結算表傳家族群組</span>
          </span>
          <span className="text-apple-gray-400 text-[20px]" aria-hidden="true">›</span>
        </Link>
        <Link href="/blog/daycare-cost-guide" className="flex items-center gap-4 min-h-[64px] border-b border-apple-gray-200 group">
          <span className="flex-1 min-w-0">
            <span className="block text-[16px] font-semibold text-apple-gray-900 group-hover:text-teal-700">日照每月自付多少</span>
            <span className="block text-[13px] text-apple-gray-500">不住機構，白天去日照中心一個月多少</span>
          </span>
          <span className="text-apple-gray-400 text-[20px]" aria-hidden="true">›</span>
        </Link>
        <Link href="/blog/ltc-tax-deduction-guide" className="flex items-center gap-4 min-h-[64px] border-b border-apple-gray-200 group">
          <span className="flex-1 min-w-0">
            <span className="block text-[16px] font-semibold text-apple-gray-900 group-hover:text-teal-700">機構費用報稅怎麼扣</span>
            <span className="block text-[13px] text-apple-gray-500">長照扣除額申報文件與常見錯誤</span>
          </span>
          <span className="text-apple-gray-400 text-[20px]" aria-hidden="true">›</span>
        </Link>
        <Link href="/tools/care-report" className="flex items-center gap-4 min-h-[64px] border-b border-apple-gray-200 group">
          <span className="flex-1 min-w-0">
            <span className="block text-[16px] font-semibold text-apple-gray-900 group-hover:text-teal-700">出院前先做一份照顧報告書</span>
            <span className="block text-[13px] text-apple-gray-500">把照顧需求整理成一份，給機構與家人看</span>
          </span>
          <span className="text-apple-gray-400 text-[20px]" aria-hidden="true">›</span>
        </Link>
      </section>

      <section className="mt-14 max-w-3xl" aria-label="常見問題">
        <h2 className="text-[20px] font-bold text-apple-gray-900 mb-4">常見問題</h2>
        {FAQS.map((f) => (
          <div key={f.q} className="border-b border-apple-gray-200 py-4">
            <h3 className="text-[16px] font-bold text-apple-gray-900 mb-1.5">{f.q}</h3>
            <p className="text-[14px] text-apple-gray-600 leading-relaxed">{f.a}</p>
          </div>
        ))}
      </section>

      <section className="mt-12 max-w-3xl" aria-label="資料來源">
        <h2 className="text-[20px] font-bold text-apple-gray-900 mb-1">數字從哪裡來</h2>
        <p className="text-[13px] text-apple-gray-500 mb-4">查證日期：{FEES_CHECKED_AT}。實際收費以機構經主管機關核定、揭示的標準為準。</p>
        {[
          { label: "衛福部社會及家庭署：各縣市老人福利機構收費標準概況", href: "https://www.sfaa.gov.tw" },
          { label: "衛福部長照專區：住宿式服務機構使用者補助方案", href: "https://1966.gov.tw" },
          { label: "國家衛生研究院：住宿式長照機構收費調查分析", href: "https://ageing.nhri.edu.tw/%e4%bd%8f%e5%ae%bf%e5%bc%8f%e9%95%b7%e7%85%a7%e6%a9%9f%e6%a7%8b%e6%94%b6%e8%b2%bb%e8%aa%bf%e6%9f%a5%e5%88%86%e6%9e%90/" },
        ].map((s) => (
          <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 min-h-[52px] border-b border-apple-gray-200 py-2 group">
            <span className="flex-1 text-[15px] font-semibold text-apple-gray-900 group-hover:text-teal-700">{s.label}</span>
            <span className="text-apple-gray-400" aria-hidden="true">›</span>
          </a>
        ))}
      </section>
    </main>
  );
}
