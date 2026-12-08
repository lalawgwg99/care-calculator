import Icon, { type IconName } from "@/components/Icon";
import Link from "next/link";
import type { Metadata } from "next";
import { absoluteUrl, pageAlternates } from "@/lib/site";

export const metadata: Metadata = {
  title: "實用工具 | CarePilot 長照領航員",
  description: "出院待辦清單、機構費用行情、在宅 vs 機構比較、外籍看護費用試算、失智應對速查、照顧者壓力檢測——長照家庭常用的免費工具，都在這頁。",
  alternates: pageAlternates("/tools"),
  openGraph: {
    title: "長照實用工具 | CarePilot 長照領航員",
    description: "出院準備、費用比較、失智應對、照顧者壓力檢測，免費工具都在這頁。",
    type: "website",
    url: absoluteUrl("/tools"),
  },
};

const TOOL_GROUPS = [
  {
    title: "出院準備",
    color: "from-teal-50 to-emerald-50",
    iconBg: "bg-teal-100",
    tools: [
      {
        href: "/tools/discharge-checklist",
        icon: "hospital" as IconName,
        title: "出院準備倒數待辦清單",
        desc: "輸入預計出院日，排好出院前 7 天到出院後 3 天的待辦",
      },
      {
        href: "/tools/care-report",
        icon: "doc" as IconName,
        title: "免費照顧報告書",
        desc: "填等級與費用，印出出院待辦、成本對照和應備文件",
      },
    ],
  },
  {
    title: "財務 & 法律",
    color: "from-blue-50 to-indigo-50",
    iconBg: "bg-blue-100",
    tools: [
      {
        href: "/tools/home-vs-institution",
        icon: "scale" as IconName,
        title: "在宅 vs 機構總成本比較",
        desc: "輸入等級與機構月費，兩邊每月實付並排比",
      },
      {
        href: "/tools/foreign-caregiver",
        icon: "users" as IconName,
        title: "外籍看護費用與資格",
        desc: "先測資格，再算每月要付多少；含休假與管理提醒",
      },
      {
        href: "/tools/facility-costs",
        icon: "coins" as IconName,
        title: "機構費用行情",
        desc: "查官方收費上限，也教你查各縣市實際收費",
      },
      {
        href: "/tools/institution-subsidy",
        icon: "coins" as IconName,
        title: "住宿式機構補助試算器",
        desc: "選資格、月費和月數，算每年補助與每月實付",
      },
      {
        href: "/insurance",
        icon: "shield" as IconName,
        title: "保險補充計算",
        desc: "輸入每月保險給付，算長照費用還差多少",
      },
      {
        href: "/insurance#legal",
        icon: "scale" as IconName,
        title: "法律事項引導",
        desc: "監護宣告、安養信託、遺囑：步驟和要備的文件",
      },
    ],
  },
  {
    title: "疾病照顧",
    color: "from-emerald-50 to-teal-50",
    iconBg: "bg-emerald-100",
    tools: [
      {
        href: "/tools/conditions",
        icon: "heart" as IconName,
        title: "疾病照顧檔案",
        desc: "點疾病，看照顧重點、對應等級和警訊",
      },
      {
        href: "/tools/conditions#timeline",
        icon: "calendar" as IconName,
        title: "照顧歷程時間軸",
        desc: "看早期、中期、晚期各要顧什麼、每月大概多少",
      },
      {
        href: "/tools/conditions#checklist",
        icon: "clipboard" as IconName,
        title: "機構評估清單",
        desc: "勾選機構條件，算分數看哪幾項還沒確認",
      },
      {
        href: "/tools/facility-checklist",
        icon: "check" as IconName,
        title: "機構挑選檢核表",
        desc: "參觀機構逐項勾，紅旗警訊一併標出來",
      },
      {
        href: "/tools/dementia-guide",
        icon: "brain" as IconName,
        title: "失智行為應對速查",
        desc: "五種常見行為：當下怎麼做、什麼不能做、何時求助",
      },
      {
        href: "/tools/barthel-check",
        icon: "clipboard" as IconName,
        title: "巴氏量表自評工具",
        desc: "點十項日常功能，算 0–100 分和依賴程度",
      },
    ],
  },
  {
    title: "照顧者健康",
    color: "from-rose-50 to-pink-50",
    iconBg: "bg-rose-100",
    tools: [
      {
        href: "/tools/caregiverhealth",
        icon: "brain" as IconName,
        title: "失智症體驗模擬",
        desc: "5 個情境，站在失智長輩的角度選一次",
      },
      {
        href: "/tools/burnout-check",
        icon: "meditation" as IconName,
        title: "照顧者倦怠檢測",
        desc: "10 題測照顧壓力，測完給喘息與諮詢電話",
      },
    ],
  },
  {
    title: "日常照顧",
    color: "from-amber-50 to-orange-50",
    iconBg: "bg-amber-100",
    tools: [
      {
        href: "/tools/daily",
        icon: "hospital" as IconName,
        title: "就診準備清單",
        desc: "填體溫、血壓、用藥和問題，印出來帶去看診",
      },
      {
        href: "/tools/daily#comm",
        icon: "chat" as IconName,
        title: "家庭溝通模板",
        desc: "填狀況，產生可直接傳的交班與緊急訊息",
      },
      {
        href: "/tools/reablement",
        icon: "star" as IconName,
        title: "微光復能任務卡",
        desc: "每週挑幾項陪長輩做，做完打勾",
      },
      {
        href: "/diary",
        icon: "note" as IconName,
        title: "照顧日記",
        desc: "每天點食慾、精神和跌倒，週末看變化摘要",
      },
    ],
  },
];

export default function ToolsPage() {
  return (
    <main className="max-w-4xl lg:max-w-6xl mx-auto px-4 py-10">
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
          出院準備、費用比較、失智應對、照顧者壓力檢測——長照家庭常用的工具都在這頁，全部免費、不用註冊。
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
          className="shrink-0 bg-amber-500 hover:bg-amber-600 text-white font-semibold text-[14px] px-5 min-h-[44px] inline-flex items-center rounded-full transition-colors"
        >
          去搜尋 →
        </Link>
      </div>
    </main>
  );
}
