import Icon, { type IconName } from "@/components/Icon";
import Link from "next/link";
import type { Metadata } from "next";
import { absoluteUrl, pageAlternates } from "@/lib/site";
import { itemListSchema } from "@/lib/structuredData";

export const metadata: Metadata = {
  title: "實用工具",
  description: "首頁補助試算、在宅 vs 機構比較、外籍看護費用試算、住宿機構補助試算、免費照顧報告書——長照家庭常用的免費工具，都在這頁。",
  alternates: pageAlternates("/tools"),
  openGraph: {
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "CarePilot 長照領航員" }],
    title: "長照實用工具 | CarePilot 長照領航員",
    description: "補助試算、費用比較、外籍看護、機構補助、照顧報告書，免費工具都在這頁。",
    type: "website",
    url: absoluteUrl("/tools"),
  },
};

// 2026-12-10 瘦身留 5 支；2026-12-14 外看／機構補助／在宅 vs 機構搬 TaiCalc 長照專區，連結直接指新網址、舊網址 301。
const TOOL_GROUPS = [
  {
    title: "費用試算",
    color: "from-blue-50 to-indigo-50",
    iconBg: "bg-blue-100",
    tools: [
      {
        href: "/",
        icon: "calculator" as IconName,
        title: "長照補助試算",
        desc: "輸入等級與收入身分，30 秒算出政府補助多少、自己要貼多少",
      },
      {
        href: "https://taicalc.com/care/home-vs-institution",
        icon: "scale" as IconName,
        title: "在宅 vs 機構總成本比較",
        desc: "輸入等級與機構月費，兩邊每月實付並排比",
      },
      {
        href: "https://taicalc.com/care/foreign-caregiver",
        icon: "users" as IconName,
        title: "外籍看護費用與資格",
        desc: "先測資格，再算每月要付多少；含休假與管理提醒",
      },
      {
        href: "https://taicalc.com/care/institution-subsidy",
        icon: "coins" as IconName,
        title: "住宿式機構補助試算器",
        desc: "選資格、月費和月數，算每年補助與每月實付",
      },
      {
        href: "/tools/caregiver-payslip",
        icon: "receipt" as IconName,
        title: "外籍看護薪資單產生器",
        desc: "每月發薪填天數，雙語明細自動算、印出來簽收",
      },
      {
        href: "/tools/caregiver-payslip/rest-record",
        icon: "receipt" as IconName,
        title: "外籍看護休假紀錄表",
        desc: "每月星期日休了沒，雙語 PDF 簽名確認",
      },
      {
        href: "/tools/caregiver-payslip/settlement",
        icon: "receipt" as IconName,
        title: "期滿／離職結算單",
        desc: "最後月薪與特休折現，雙語簽收結清",
      },
      {
        href: "/tools/caregiver-payslip/annual-record",
        icon: "receipt" as IconName,
        title: "12 個月年度薪資紀錄",
        desc: "一整年實領一頁看完，保存五年",
      },
      {
        href: "/tools/family-split",
        icon: "users" as IconName,
        title: "照顧費家人分攤",
        desc: "兄弟姊妹先講好比例，結算表傳家族 LINE 群組",
      },
    ],
  },
  {
    title: "出院準備",
    color: "from-teal-50 to-emerald-50",
    iconBg: "bg-teal-100",
    tools: [
      {
        href: "/tools/institution-fees",
        icon: "coins" as IconName,
        title: "機構月費行情",
        desc: "縣市收費標準對照、問價清單，補助扣完自付先算",
      },
      {
        href: "/tools/care-report",
        icon: "doc" as IconName,
        title: "免費照顧報告書",
        desc: "填等級與費用，印出出院待辦、成本對照和應備文件",
      },
    ],
  },
];

export default function ToolsPage() {
  const listSchema = itemListSchema(
    TOOL_GROUPS.flatMap((group) =>
      group.tools.map((tool) => ({
        name: tool.title,
        url: tool.href.startsWith("http") ? tool.href : absoluteUrl(tool.href),
      }))
    )
  );

  return (
    <main className="max-w-4xl lg:max-w-6xl mx-auto px-4 py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(listSchema) }} />
      {/* Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 bg-amber-100 rounded-full px-4 py-2 mb-3">
          <Icon name="wrench" size={18} />
          <span className="text-[13px] font-semibold text-amber-800">實用工具箱</span>
        </div>
        <h1 className="text-[32px] font-bold text-apple-gray-900 mb-3">
          照顧工具
        </h1>
        <p className="text-[16px] text-apple-gray-500 max-w-xl mx-auto">
          補助試算、費用比較、外籍看護、機構補助、照顧報告書——長照家庭常用的工具都在這頁，全部免費、不用註冊。
        </p>
      </div>

      {/* Tool Groups */}
      <div className="space-y-6">
        {TOOL_GROUPS.map((group) => (
          <section key={group.title}>
            <h2 className="text-[16px] font-semibold text-apple-gray-500 uppercase tracking-wider mb-2 px-1">
              {group.title}
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {group.tools.map((tool) => (
                <Link
                  key={tool.href}
                  href={tool.href}
                  className={`bg-gradient-to-br ${group.color} border border-white/80 rounded-[14px] p-4 sm:p-5 flex items-start gap-4 hover:shadow-apple-hover transition-shadow group`}
                >
                  <div className={`${group.iconBg} rounded-[14px] w-11 h-11 flex items-center justify-center shrink-0`}>
                    <Icon name={tool.icon} size={22} />
                  </div>
                  <div>
                    <div className="font-semibold text-[15px] text-apple-gray-900 group-hover:text-amber-800 transition-colors">
                      {tool.title}
                    </div>
                    <div className="text-[13px] text-apple-gray-500 mt-0.5 leading-snug">
                      {tool.desc}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>

      {/* Resource Search CTA */}
      <div className="mt-8 bg-gradient-to-r from-amber-50 to-orange-50 border border-orange-100 rounded-[14px] p-5 sm:p-6 flex items-center justify-between gap-4">
        <div>
          <div className="font-bold text-[17px] text-apple-gray-900 mb-1">要找機構或支持團體電話？</div>
          <div className="text-[14px] text-apple-gray-500">用縣市或關鍵字搜尋機構與支持團體的聯絡方式</div>
        </div>
        <Link
          href="/search"
          className="shrink-0 bg-amber-700 hover:bg-amber-800 text-white font-semibold text-[14px] px-5 min-h-[44px] inline-flex items-center rounded-full transition-colors"
        >
          去搜尋 →
        </Link>
      </div>
    </main>
  );
}
