import Icon from "@/components/Icon";
import Link from "next/link";
import CaregiverPayslip from "@/components/CaregiverPayslip";
import SourceList from "@/components/SourceList";
import type { Metadata } from "next";
import { absoluteUrl, pageAlternates } from "@/lib/site";
import { POLICY_SOURCES } from "@/lib/policyData";
import { faqPageSchema, webApplicationSchema } from "@/lib/structuredData";

export const metadata: Metadata = {
  title: "外籍看護薪資單產生器｜雙語明細印出來簽收，加班費自動算",
  description:
    "每月發薪給外籍看護，填月薪和休假未休天數，自動算加班費（月薪÷30）、扣健保自付，產出中文＋印尼文/越南文/英文雙語薪資單，可列印簽收、複製文字、傳 LINE。免費，不用註冊。",
  alternates: pageAlternates("/tools/caregiver-payslip"),
  openGraph: {
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "CarePilot 長照領航員" }],
    title: "外籍看護薪資單產生器 | CarePilot 長照領航員",
    description: "雙語薪資明細自動算、印出來簽收，加班費和健保扣款一次算清。",
    type: "website",
    url: absoluteUrl("/tools/caregiver-payslip"),
  },
};

const FAQS = [
  {
    q: "加班費為什麼是月薪除以 30？",
    a: "家庭看護工不適用勞基法，休假和加班依勞動契約，常見約定是休假日出勤給一日薪資，也就是月薪 ÷ 30。月薪 20,000 元時每天 667 元，整月 4 個星期日都沒休，加班費就是 2,668 元。你的契約如果約定不同，以契約為準。",
  },
  {
    q: "薪資單一定要雙語嗎？",
    a: "雇主依法要提供雙語薪資明細給移工簽收，讓他看得懂自己領了多少、被扣了什麼。只給中文、或只給現金沒明細，發生爭議時雇主站不住腳，也可能被罰。印出來讓看護簽名留底，對雙方都是保障。",
  },
  {
    q: "仲介說服務費要我從薪資扣，可以嗎？",
    a: "不可以。仲介服務費、貸款、體檢費都不能由雇主從看護薪水代扣，勞動部明定不可代扣，扣了算未全額給付工資，可罰 6–30 萬元並廢止聘僱許可。看護付給仲介的服務費有法定上限：第 1 年每月 1,800 元、第 2 年 1,700 元、第 3 年起 1,500 元，由看護自己繳付。仲介要求你代扣，打 1955 問清楚再處理。",
  },
  {
    q: "就業安定費和雇主健保為什麼不在薪資單上？",
    a: "那兩筆是雇主繳給政府的錢，不是看護的薪資，所以不能從他的薪水扣，也不用印在給他的明細上。本頁下方有雇主總支出摘要，幫你算這個月全部要出多少；繳費單寄送頻率是健保每 2 個月、就業安定費每 3 個月，金額以繳費單為準。",
  },
];

export default function CaregiverPayslipPage() {
  const appSchema = webApplicationSchema({
    name: "外籍看護薪資單產生器",
    description:
      "每月發薪給外籍看護，填月薪和休假未休天數，自動算加班費（月薪÷30）、扣健保自付，產出中文＋印尼文/越南文/英文雙語薪資單，可列印簽收、複製文字、傳 LINE。免費，不用註冊。",
    url: absoluteUrl("/tools/caregiver-payslip"),
  });

  return (
    <main className="max-w-4xl lg:max-w-6xl mx-auto px-4 py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqPageSchema(FAQS)) }} />
      <div className="mb-8 print:hidden">
        <div className="inline-flex items-center gap-2 bg-teal-100 rounded-full px-4 py-2 mb-4">
          <Icon name="receipt" size={18} />
          <span className="text-[13px] font-semibold text-teal-800">每月發薪用</span>
        </div>
        <h1 className="text-[30px] font-bold text-apple-gray-900 mb-3">
          外籍看護薪資單產生器
        </h1>
        <p className="text-[15px] text-apple-gray-500 max-w-2xl leading-relaxed">
          外籍家庭看護月薪下限 20,000 元，休假未休加班費以月薪÷30 計算（月薪 20,000 元時每天 667 元）。
          每月發薪給看護，填月薪和休假未休天數，加班費、健保扣款自動算好，
          產出中文＋印尼文／越南文／英文的雙語明細，印出來讓他簽收。
          免費、不用註冊，資料只存在你的手機裡。
        </p>
      </div>

      <CaregiverPayslip />

      {/* 白話說明 */}
      <section className="mt-14 print:hidden">
        <h2 className="text-[20px] font-bold text-apple-gray-900 mb-4">發薪前先知道四件事</h2>
        <div className="grid md:grid-cols-2 gap-x-10 gap-y-6 max-w-4xl">
          <div>
            <h3 className="font-bold text-[16px] text-apple-gray-900 mb-1.5">加班費怎麼算</h3>
            <p className="text-[14px] text-apple-gray-600 leading-relaxed">
              看護每 7 天休 1 天是常見約定。休假沒休、留在家裡工作，
              那天要多給一日薪資：月薪 ÷ 30。月薪 20,000 元就是每天 667 元，
              整月沒休（4 個星期日）多給 2,668 元。也可以約定補休，但要在契約講清楚。
            </p>
          </div>
          <div>
            <h3 className="font-bold text-[16px] text-apple-gray-900 mb-1.5">
              雙語明細是法定義務
            </h3>
            <p className="text-[14px] text-apple-gray-600 leading-relaxed">
              雇主必須提供雙語薪資明細供移工簽收——中文一份、他的母語一份，
              讓他看懂每一筆。簽完的明細自己留底，日後有爭議就是證據。
            </p>
          </div>
          <div>
            <h3 className="font-bold text-[16px] text-apple-gray-900 mb-1.5">
              薪資不能扣留、不能代領
            </h3>
            <p className="text-[14px] text-apple-gray-600 leading-relaxed">
              薪水要直接給看護本人，不能由仲介代領，也不能用「怕他亂花」、
              「合約沒做完」等理由扣住不給。只能扣依法該扣的健保自付 458 元；
              仲介服務費、貸款、體檢費都不可代扣，扣了可罰 6–30 萬元並廢止聘僱許可。
            </p>
          </div>
          <div>
            <h3 className="font-bold text-[16px] text-apple-gray-900 mb-1.5">
              有疑問打 1955
            </h3>
            <p className="text-[14px] text-apple-gray-600 leading-relaxed">
              1955 是勞工諮詢申訴專線，雇主和移工都能打，有三方通譯。
              薪資、休假、仲介收費有爭議，先打這支問清楚再處理。
            </p>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="mt-12 print:hidden">
        <h2 className="text-[20px] font-bold text-apple-gray-900 mb-4">常見問題</h2>
        <div className="space-y-3 max-w-4xl">
          {FAQS.map((f) => (
            <details
              key={f.q}
              className="bg-white rounded-[14px] shadow-apple border border-apple-gray-200/60 px-5 py-4 group"
            >
              <summary className="font-semibold text-[15px] text-apple-gray-900 cursor-pointer list-none flex items-center justify-between gap-3 min-h-[44px]">
                {f.q}
                <span className="text-teal-600 transition-transform group-open:rotate-45 text-lg leading-none">
                  ＋
                </span>
              </summary>
              <p className="mt-3 text-[14px] text-apple-gray-600 leading-relaxed">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* 來源 */}
      <section className="mt-12 print:hidden max-w-4xl">
        <h2 className="font-bold text-[16px] text-apple-gray-900 mb-3">資料來源</h2>
        <ul className="space-y-2 text-[13px] text-apple-gray-600 leading-relaxed list-disc pl-5">
          <li>
            月薪下限與就業安定費：勞動力發展署雇主常見問答（
            <a
              href={POLICY_SOURCES.foreignCaregiverWage}
              target="_blank"
              rel="noopener noreferrer"
              className="text-teal-700 underline"
            >
              fw.wda.gov.tw
            </a>
            ），家事移工月薪 $20,000（2022 年 8 月 10 日起）、就業安定費每月 $2,000，
            低收入戶與中低收入戶免繳。
          </li>
          <li>
            健保費：115 年健保費負擔金額表（投保金額 $29,500 級距，雇主負擔 $1,428、
            移工自付 $458）。
          </li>
          <li>
            仲介服務費上限：勞動部「私立就業服務機構收費項目及金額標準」，
            移工負擔第 1 年每月 $1,800、第 2 年 $1,700、第 3 年起 $1,500。
          </li>
          <li>職災保險費為估算值（約 $56/月），實際以勞保局繳費單為準。</li>
        </ul>
      </section>

      <p className="mt-12 print:hidden text-[15px] text-apple-gray-600">
        薪資誰出？兄弟姊妹分攤算這裡：
        <Link
          href="/tools/family-split"
          className="text-teal-700 font-semibold underline underline-offset-4 mx-1"
        >
          照顧費家人分攤
        </Link>
        ，先講好比例、結算表傳家族群組。
      </p>
      <SourceList />
    </main>
  );
}
