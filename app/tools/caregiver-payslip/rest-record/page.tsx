import Link from "next/link";
import Icon from "@/components/Icon";
import EmployerDocTool from "@/components/EmployerDocTool";
import SourceList from "@/components/SourceList";
import type { Metadata } from "next";
import { absoluteUrl, pageAlternates } from "@/lib/site";
import { faqPageSchema, webApplicationSchema } from "@/lib/structuredData";

export const metadata: Metadata = {
  title: "外籍看護休假紀錄表｜每月星期日休了沒，雙語 PDF 簽名確認",
  description: "外籍家庭看護每月休假紀錄表：勾選每個星期日休了沒，未休加班費（月薪÷30）自動算，產出中文＋印尼文/越南文/菲律賓文/泰文/英文雙語 PDF，雙方簽名留底。免費免註冊。",
  alternates: pageAlternates("/tools/caregiver-payslip/rest-record"),
  openGraph: {
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "CarePilot 長照領航員" }],
    title: "外籍看護休假紀錄表 | CarePilot 長照領航員",
    description: "外籍家庭看護每月休假紀錄表：勾選每個星期日休了沒，未休加班費（月薪÷30）自動算，產出中文＋印尼文/越南文/菲律賓文/泰文/英文雙語 PDF，雙方簽名留底。免費免註冊。",
    type: "website",
    url: absoluteUrl("/tools/caregiver-payslip/rest-record"),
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
    name: "外籍看護休假紀錄表",
    description: "外籍家庭看護每月休假紀錄表：勾選每個星期日休了沒，未休加班費（月薪÷30）自動算，產出中文＋印尼文/越南文/菲律賓文/泰文/英文雙語 PDF，雙方簽名留底。免費免註冊。",
    url: absoluteUrl("/tools/caregiver-payslip/rest-record"),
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
        <h1 className="text-[30px] font-bold text-apple-gray-900 mb-3">外籍看護休假紀錄表</h1>
        <p className="text-[15px] text-apple-gray-500 max-w-2xl leading-relaxed">看護每 7 天休 1 天，休了沒、未休要給多少加班費，逐週記下來雙方簽名，之後才不會各說各話。勾選這個月每個星期日的狀況，雙語紀錄表 PDF 直接下載。</p>
      </div>
      <EmployerDocTool kind="rest-record" />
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
        <h2 className="text-[20px] font-bold text-apple-gray-900 mb-2">休假規定先看懂</h2>
        <Link href="/blog/foreign-caregiver-rest-day" className="flex items-center gap-4 min-h-[64px] border-b border-apple-gray-200 group">
          <span className="flex-1 min-w-0">
            <span className="block text-[16px] font-semibold text-apple-gray-900 group-hover:text-teal-700">休假規定：每 7 天休 1 天</span>
            <span className="block text-[13px] text-apple-gray-500">星期日休假與未休加班費的規定</span>
          </span>
          <span className="text-apple-gray-400 text-[20px]" aria-hidden="true">›</span>
        </Link>
      </section>
      <SourceList />
    </main>
  );
}
