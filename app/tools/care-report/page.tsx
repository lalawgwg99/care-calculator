import Link from "next/link";
import Icon from "@/components/Icon";
import CareReport from "@/components/CareReport";
import type { Metadata } from "next";
import { absoluteUrl, pageAlternates } from "@/lib/site";
import { webApplicationSchema } from "@/lib/structuredData";

export const metadata: Metadata = {
  title: "免費照顧報告書｜出院待辦＋成本對照＋應備文件，一頁印出來帶著走",
  description:
    "把出院待辦、在宅 vs 機構每月成本、應備文件整理成一頁，可列印成 PDF 帶去醫院或照管中心。免費，不用註冊。",
  alternates: pageAlternates("/tools/care-report"),
  openGraph: {
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "CarePilot 長照領航員" }],
    title: "免費照顧報告書 | CarePilot 長照領航員",
    description: "待辦時程、成本對照、應備文件整理成一頁，可列印成 PDF 帶著走。",
    type: "website",
    url: absoluteUrl("/tools/care-report"),
  },
};

export default function CareReportPage() {
  const appSchema = webApplicationSchema({
    name: "照顧報告書",
    description:
      "把出院待辦、在宅 vs 機構每月成本、應備文件整理成一頁，可列印成 PDF 帶去醫院或照管中心。免費，不用註冊。",
    url: absoluteUrl("/tools/care-report"),
  });

  return (
    <main className="max-w-4xl lg:max-w-6xl mx-auto px-4 py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appSchema) }} />
      <div className="text-center mb-8 print:hidden">
        <div className="inline-flex items-center gap-2 bg-teal-100 rounded-full px-4 py-2 mb-4">
          <Icon name="doc" size={18} />
          <span className="text-[13px] font-semibold text-teal-800">列印帶著走</span>
        </div>
        <h1 className="text-[30px] font-bold text-apple-gray-900 mb-3">照顧報告書</h1>
        <p className="text-[15px] text-apple-gray-500 max-w-2xl mx-auto leading-relaxed">
          住宿機構補助每月 15,000 元、每年上限 180,000 元，在宅照顧補助依 CMS 失能等級核定，兩邊每月自己出多少，報告書並排算給你看。
          長輩要出院了，接下來要辦什麼、要帶哪些文件，這頁幫你整理成一張。填好印出來，帶去醫院或照管中心就能用。免費，不用註冊。
        </p>
      </div>

      <CareReport />
      <section className="mt-12 max-w-3xl print:hidden" aria-label="延伸閱讀">
        <h2 className="text-[20px] font-bold text-apple-gray-900 mb-2">報告書填完，接著看這三件</h2>
        <Link href="/tools/institution-fees" className="flex items-center gap-4 min-h-[64px] border-b border-apple-gray-200 group">
          <span className="flex-1 min-w-0">
            <span className="block text-[16px] font-semibold text-apple-gray-900 group-hover:text-teal-700">機構月費行情先看</span>
            <span className="block text-[13px] text-apple-gray-500">各縣市收費標準與問價十項清單</span>
          </span>
          <span className="text-apple-gray-400 text-[20px]" aria-hidden="true">›</span>
        </Link>
        <Link href="/blog/cms-level-assessment-guide" className="flex items-center gap-4 min-h-[64px] border-b border-apple-gray-200 group">
          <span className="flex-1 min-w-0">
            <span className="block text-[16px] font-semibold text-apple-gray-900 group-hover:text-teal-700">CMS 等級怎麼判定</span>
            <span className="block text-[13px] text-apple-gray-500">失能等級決定補助額度，評估看什麼</span>
          </span>
          <span className="text-apple-gray-400 text-[20px]" aria-hidden="true">›</span>
        </Link>
        <Link href="/tools/family-split" className="flex items-center gap-4 min-h-[64px] border-b border-apple-gray-200 group">
          <span className="flex-1 min-w-0">
            <span className="block text-[16px] font-semibold text-apple-gray-900 group-hover:text-teal-700">費用家人怎麼分</span>
            <span className="block text-[13px] text-apple-gray-500">兄弟姊妹分攤比例與金額一次算清</span>
          </span>
          <span className="text-apple-gray-400 text-[20px]" aria-hidden="true">›</span>
        </Link>
      </section>
    </main>
  );
}
