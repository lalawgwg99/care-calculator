import Icon, { type IconName } from "@/components/Icon";
import type { Metadata } from "next";
import DementiaSimulator from "@/components/DementiaSimulator";
import { absoluteUrl, pageAlternates } from "@/lib/site";

export const metadata: Metadata = {
  title: "照顧者健康工具 | CarePilot 長照領航員",
  description: "兩個小工具：5 個情境體驗失智長輩的感受，10 題測你自己的照顧壓力；測完附喘息申請與諮詢電話。",
  alternates: pageAlternates("/tools/caregiverhealth"),
  openGraph: {
    title: "照顧者健康工具 | CarePilot 長照領航員",
    description: "5 個情境體驗失智長輩的感受，10 題測你的照顧壓力，測完附喘息申請與諮詢電話。",
    type: "website",
    url: absoluteUrl("/tools/caregiverhealth"),
  },
};

export default function CaregiverHealthPage() {
  return (
    <main className="max-w-3xl lg:max-w-5xl mx-auto px-4 py-10 space-y-6">
      <div className="text-center">
        <div className="inline-flex items-center gap-2 bg-rose-100 rounded-full px-4 py-2 mb-4">
          <Icon name="meditation" size={18} />
          <span className="text-[13px] font-semibold text-rose-800">照顧者健康</span>
        </div>
        <h1 className="text-[28px] font-bold text-apple-gray-900 mb-2">
          照顧者身心健康
        </h1>
        <p className="text-[15px] text-apple-gray-500">
          失智溝通模擬＋照顧壓力檢測，兩個小工具
        </p>
      </div>

      <DementiaSimulator />

      <div id="burnout">
        <a
          href="/tools/burnout-check"
          className="block bg-white rounded-[14px] border border-rose-200/70 p-6 hover:bg-rose-50/40 transition-colors"
        >
          <span className="flex items-center gap-2 text-rose-600 mb-2">
            <Icon name="heart" size={22} />
            <span className="text-[17px] font-bold text-apple-gray-900">照顧者壓力自我檢測</span>
          </span>
          <span className="block text-[14px] text-apple-gray-500 leading-relaxed">
            10 題，1 分鐘，測你現在的照顧壓力。測完附喘息申請與諮詢電話。
          </span>
          <span className="mt-3 inline-flex items-center gap-1 text-[14px] font-semibold text-rose-600">
            開始檢測 →
          </span>
        </a>
      </div>
    </main>
  );
}
