import Link from "next/link";
import Icon from "@/components/Icon";
import EmployerDocTool from "@/components/EmployerDocTool";
import SourceList from "@/components/SourceList";
import type { Metadata } from "next";
import { absoluteUrl, pageAlternates } from "@/lib/site";
import { faqPageSchema, webApplicationSchema } from "@/lib/structuredData";

export const metadata: Metadata = {
  title: "外籍看護期滿離職結算單｜最後月薪、特休折現一次結清",
  description: "外籍家庭看護期滿或離職結算單：最後一個月薪資、休假未休與特休折現、扣健保自付，實領自動算，產出雙語 PDF 簽收結清。免費免註冊。",
  alternates: pageAlternates("/tools/caregiver-payslip/settlement"),
  openGraph: {
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "CarePilot 長照領航員" }],
    title: "外籍看護期滿／離職結算單 | CarePilot 長照領航員",
    description: "外籍家庭看護期滿或離職結算單：最後一個月薪資、休假未休與特休折現、扣健保自付，實領自動算，產出雙語 PDF 簽收結清。免費免註冊。",
    type: "website",
    url: absoluteUrl("/tools/caregiver-payslip/settlement"),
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
    name: "外籍看護期滿／離職結算單",
    description: "外籍家庭看護期滿或離職結算單：最後一個月薪資、休假未休與特休折現、扣健保自付，實領自動算，產出雙語 PDF 簽收結清。免費免註冊。",
    url: absoluteUrl("/tools/caregiver-payslip/settlement"),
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
        <h1 className="text-[30px] font-bold text-apple-gray-900 mb-3">外籍看護期滿／離職結算單</h1>
        <p className="text-[15px] text-apple-gray-500 max-w-2xl leading-relaxed">看護期滿或離職，最後一筆錢最容易算不清：最後月薪、沒休完的假、特休折現，逐項列出來雙語簽收，雙方都安心。</p>
      </div>
      <EmployerDocTool kind="settlement" />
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
        <h2 className="text-[20px] font-bold text-apple-gray-900 mb-2">結算前，先看這兩件</h2>
        <Link href="/blog/foreign-caregiver-renewal" className="flex items-center gap-4 min-h-[64px] border-b border-apple-gray-200 group">
          <span className="flex-1 min-w-0">
            <span className="block text-[16px] font-semibold text-apple-gray-900 group-hover:text-teal-700">續聘前把舊帳結清</span>
            <span className="block text-[13px] text-apple-gray-500">續聘流程與結清舊帳的順序</span>
          </span>
          <span className="text-apple-gray-400 text-[20px]" aria-hidden="true">›</span>
        </Link>
        <Link href="/blog/foreign-caregiver-annual-leave" className="flex items-center gap-4 min-h-[64px] border-b border-apple-gray-200 group">
          <span className="flex-1 min-w-0">
            <span className="block text-[16px] font-semibold text-apple-gray-900 group-hover:text-teal-700">特休折現算法</span>
            <span className="block text-[13px] text-apple-gray-500">特休沒休完，一天折多少錢</span>
          </span>
          <span className="text-apple-gray-400 text-[20px]" aria-hidden="true">›</span>
        </Link>
      </section>
      <SourceList />
    </main>
  );
}
