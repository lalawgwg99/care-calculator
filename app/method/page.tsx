import type { Metadata } from "next";
import Link from "next/link";
import { POLICY_SOURCES, POLICY_VERSION } from "@/lib/policyData";
import { EMPLOYER_SOURCES, SOURCES_CHECKED_AT } from "@/constants/officialSources";
import { absoluteUrl, pageAlternates } from "@/lib/site";

export const metadata: Metadata = {
  title: "計算方法與資料來源",
  description:
    "CarePilot 是非官方民間工具。補助、薪資單、分攤的數字怎麼算、依哪條法規、多久校對一次，都寫在這裡，附官方來源連結。",
  alternates: pageAlternates("/method"),
  openGraph: {
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "CarePilot 長照領航員" }],
    title: "計算方法與資料來源 | CarePilot 長照領航員",
    description: "非官方民間工具，數字依官方法規與公告計算，算法與來源公開。",
    url: absoluteUrl("/method"),
    locale: "zh_TW",
    type: "website",
  },
};

const LTC_SOURCES = [
  { label: "衛福部長照專區", detail: "長照給付、申請流程、1966 專線", href: POLICY_SOURCES.longTermCare },
  { label: "長照 3.0 修正說明", detail: "給付辦法修正與施行日期", href: POLICY_SOURCES.longTermCareAmendment },
  { label: "輔具補助說明", detail: "輔具與居家無障礙補助組別", href: POLICY_SOURCES.assistiveDevices },
  { label: "財政部長照扣除額", detail: "綜合所得稅長照特別扣除額", href: POLICY_SOURCES.longTermCareTax },
];

export default function MethodPage() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "計算方法與資料來源",
    description:
      "CarePilot 是非官方民間工具。補助、薪資單、分攤的數字怎麼算、依哪條法規、多久校對一次，附官方來源連結。",
    url: absoluteUrl("/method"),
    inLanguage: "zh-TW",
  };

  return (
    <main className="max-w-3xl mx-auto px-4 pt-8 pb-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <nav className="text-[13px] text-apple-gray-400 mb-5" aria-label="麵包屑">
        <Link href="/" className="hover:text-apple-gray-700">首頁</Link>
        <span className="mx-2">/</span>
        <span className="text-apple-gray-600">計算方法與資料來源</span>
      </nav>

      <h1 className="text-[28px] sm:text-[34px] font-bold tracking-tight text-apple-gray-900 mb-5">
        計算方法與資料來源
      </h1>

      <section className="mb-8">
        <h2 className="text-[19px] font-bold text-apple-gray-900 mb-3">先講清楚：我們不是官方</h2>
        <p className="text-[15px] text-apple-gray-600 leading-relaxed">
          CarePilot 長照領航員（carepilot1966.com）是民間做的免費工具站，
          不是衛福部、不是勞動部、不是仲介、也不是照顧機構。
          網址裡的 1966 是提醒你打長照專線，不是官方身分。
          我們做的事只有一件：把官方公布的額度、費率和法規，
          做成輸入幾個條件就有答案的試算工具，算法和來源都公開在這一頁。
        </p>
      </section>

      <section className="mb-8">
        <h2 className="text-[19px] font-bold text-apple-gray-900 mb-3">長照補助怎麼算</h2>
        <ul className="text-[15px] text-apple-gray-600 leading-relaxed space-y-2 list-disc pl-5">
          <li>額度依《長期照顧服務申請及給付辦法》附表二：CMS 2 級每月 10,020 元到 8 級 36,180 元；喘息年額 32,340 元（2–6 級）／48,510 元（7–8 級）。</li>
          <li>交通接送依附表三分四區，每月 1,680／1,840／2,000／2,400 元，偏遠鄉鎮與離島屬第四區。</li>
          <li>自付比率依身分別（給付辦法第 14 條）：照顧與喘息一般戶 16%、第二類 5%、第一類 0%；輔具一般戶 30%。</li>
          <li>部分負擔小數點後無條件捨去，依附表五備註原文，不用四捨五入。例：CMS 4 級一般戶自付 2,972 元、補助 15,608 元。</li>
          <li>聘外籍看護的家庭，照顧額度剩 30% 可用在日照、家庭托顧與喘息，不是歸零。</li>
          <li>住宿機構補助每月 15,000 元、每年上限 180,000 元，資格以照管中心核定為準。</li>
        </ul>
        <p className="text-[14px] text-apple-gray-500 mt-3">
          政策數字最後核對：{POLICY_VERSION}。實際等級與金額由各縣市照管中心評估核定，重大決定前打 1966 確認。
        </p>
      </section>

      <section className="mb-8">
        <h2 className="text-[19px] font-bold text-apple-gray-900 mb-3">外籍看護薪資單怎麼算</h2>
        <ul className="text-[15px] text-apple-gray-600 leading-relaxed space-y-2 list-disc pl-5">
          <li>家事移工約定月薪下限 20,000 元（2022 年 8 月 10 日起），不適用勞基法最低工資。</li>
          <li>休假未休加班費依勞動契約常見約定：月薪 ÷ 30，月薪 20,000 元時每天 667 元。你的契約約定不同，以契約為準。</li>
          <li>健保依投保金額 29,500 元級距：看護自付 458 元、雇主負擔 1,428 元。</li>
          <li>雇主另外繳就業安定費每月 2,000 元（低收／中低收免繳）與職災保險約 56 元，這兩筆不能從薪水扣。</li>
          <li>雙語明細、記載項目與保存五年，依《雇主聘僱外國人許可及管理辦法》第 66 條。</li>
          <li>範例：月薪 20,000＋加班費 2,668（4 天）−健保 458＝實領 22,210 元。</li>
        </ul>
      </section>

      <section className="mb-8">
        <h2 className="text-[19px] font-bold text-apple-gray-900 mb-3">家人分攤怎麼算</h2>
        <p className="text-[15px] text-apple-gray-600 leading-relaxed">
          比例由家人自己講好（平均、依收入、出力多的少出錢都可以），
          工具只做算術：總額 × 比例＝每人應出，再扣掉各自已先付的，
          算出誰轉給誰、轉多少。捨入差額歸應分攤最多的人，總額一毛不差。
          民法扶養是依經濟能力分擔，不是強制平分；這張表是家人協議的紀錄，不是法律文件。
        </p>
      </section>

      <section className="mb-8">
        <h2 className="text-[19px] font-bold text-apple-gray-900 mb-3">官方來源</h2>
        <p className="text-[13px] text-apple-gray-500 mb-4">
          雇主相關來源查證日期：{SOURCES_CHECKED_AT}。法規或費率調整時，以官方公告與繳費單為準。
        </p>
        <ul className="space-y-2.5">
          {[...LTC_SOURCES, ...EMPLOYER_SOURCES].map((s) => (
            <li key={s.label}>
              <a
                href={s.href}
                {...(s.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="text-[15px] font-medium text-apple-orange hover:underline underline-offset-4"
              >
                {s.label} →
              </a>
              <span className="block text-[13px] text-apple-gray-500">{s.detail}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="mb-8">
        <h2 className="text-[19px] font-bold text-apple-gray-900 mb-3">多久校對一次</h2>
        <p className="text-[15px] text-apple-gray-600 leading-relaxed">
          政策數字與官方附表逐筆核對後才上站，文章與工具頁標查證日期；
          法規修正、費率調整或最低工資變動時，當天更新並改查證日期。
          發現數字對不上官方公告，來信告訴我們，查證屬實立刻更正。
        </p>
      </section>

      <div className="text-center pt-2">
        <Link
          href="/tools/caregiver-payslip"
          className="inline-block px-8 py-3 rounded-[10px] bg-apple-orange text-white text-[15px] font-semibold"
        >
          去算薪資單
        </Link>
      </div>
    </main>
  );
}
