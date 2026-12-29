import Link from "next/link";
import Icon from "@/components/Icon";
import EmployerDocTool from "@/components/EmployerDocTool";
import SourceList from "@/components/SourceList";
import type { Metadata } from "next";
import { absoluteUrl, pageAlternates } from "@/lib/site";
import { faqPageSchema, webApplicationSchema } from "@/lib/structuredData";

export const metadata: Metadata = {
  title: "外籍看護年度薪資紀錄｜12 個月實領一頁看完，雙語 PDF",
  description: "外籍家庭看護 12 個月年度薪資紀錄：依月薪與每月休假未休天數算每月實領與年度合計，一頁雙語 PDF，雇主保存五年不用翻十二張薪資單。免費免註冊。",
  alternates: pageAlternates("/tools/caregiver-payslip/annual-record"),
  openGraph: {
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "CarePilot 長照領航員" }],
    title: "外籍看護 12 個月年度薪資紀錄 | CarePilot 長照領航員",
    description: "外籍家庭看護 12 個月年度薪資紀錄：依月薪與每月休假未休天數算每月實領與年度合計，一頁雙語 PDF，雇主保存五年不用翻十二張薪資單。免費免註冊。",
    type: "website",
    url: absoluteUrl("/tools/caregiver-payslip/annual-record"),
  },
};

const FAQS = [
  {
    q: "這份文件要保存多久？",
    a: "薪資明細依《雇主聘僱外國人許可及管理辦法》第 66 條，雇主自行保存五年。休假紀錄與結算單建議比照保存，發生爭議時就是證據。",
  },
  {
    q: "加班費和折現怎麼算？",
    a: "休假未休、特休折現都以月薪÷30 計一日薪資。月薪 20,000 元時每天 667 元。契約約定不同，以契約為準。",
  },
];

export default function Page() {
  const appSchema = webApplicationSchema({
    name: "外籍看護 12 個月年度薪資紀錄",
    description: "外籍家庭看護 12 個月年度薪資紀錄：依月薪與每月休假未休天數算每月實領與年度合計，一頁雙語 PDF，雇主保存五年不用翻十二張薪資單。免費免註冊。",
    url: absoluteUrl("/tools/caregiver-payslip/annual-record"),
  });
  return (
    <main className="max-w-4xl lg:max-w-6xl mx-auto px-4 py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqPageSchema(FAQS)) }} />
      <div className="mb-8 print:hidden">
        <div className="inline-flex items-center gap-2 bg-teal-100 rounded-full px-4 py-2 mb-4">
          <Icon name="receipt" size={18} />
          <span className="text-[13px] font-semibold text-teal-800">雇主文件包</span>
        </div>
        <h1 className="text-[30px] font-bold text-apple-gray-900 mb-3">外籍看護 12 個月年度薪資紀錄</h1>
        <p className="text-[15px] text-apple-gray-500 max-w-2xl leading-relaxed">薪資明細雇主要保存五年。把一整年每月實領整理成一頁，查帳、續聘談薪水、家人分攤對帳都方便。</p>
      </div>
      <EmployerDocTool kind="annual-record" />
      <section className="mt-12 print:hidden">
        <h2 className="text-[20px] font-bold text-apple-gray-900 mb-4">常見問題</h2>
        <div className="space-y-3 max-w-4xl">
          {FAQS.map((f) => (
            <details key={f.q} className="border-b border-apple-gray-200 pb-3">
              <summary className="cursor-pointer min-h-[44px] flex items-center text-[16px] font-semibold text-apple-gray-900">{f.q}</summary>
              <p className="text-[14px] text-apple-gray-600 leading-relaxed mt-1">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
      <section className="mt-12 max-w-3xl print:hidden" aria-label="延伸閱讀">
        <h2 className="text-[20px] font-bold text-apple-gray-900 mb-2">紀錄保存的規定</h2>
        <Link href="/blog/foreign-caregiver-payslip-guide" className="flex items-center gap-4 min-h-[64px] border-b border-apple-gray-200 group">
          <span className="flex-1 min-w-0">
            <span className="block text-[16px] font-semibold text-apple-gray-900 group-hover:text-teal-700">薪資明細保存五年的規定</span>
            <span className="block text-[13px] text-apple-gray-500">薪資單必備欄位與範例</span>
          </span>
          <span className="text-apple-gray-400 text-[20px]" aria-hidden="true">›</span>
        </Link>
      </section>
      <SourceList />
    </main>
  );
}
