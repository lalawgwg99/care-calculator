import Icon, { type IconName } from "@/components/Icon";
import type { Metadata } from "next";
import ReablementCards from "@/components/ReablementCards";
import { absoluteUrl, pageAlternates } from "@/lib/site";

export const metadata: Metadata = {
  title: "微光復能任務卡 | CarePilot 長照領航員",
  description: "每週挑幾項陪長輩做：扶椅站立、記憶遊戲、一起備餐、散步。每張卡有步驟與時間，做完打勾。",
  alternates: pageAlternates("/tools/reablement"),
  openGraph: {
    title: "微光復能任務卡 | CarePilot 長照領航員",
    description: "扶椅站立、記憶遊戲、一起備餐、散步，每週挑幾項做。",
    type: "website",
    url: absoluteUrl("/tools/reablement"),
  },
};

export default function ReablementPage() {
  return (
    <main className="max-w-2xl lg:max-w-4xl mx-auto px-4 py-10 space-y-6">
      <div className="text-center">
        <div className="inline-flex items-center gap-2 bg-amber-100 rounded-full px-4 py-2 mb-4">
          <Icon name="star" size={18} />
          <span className="text-[13px] font-semibold text-amber-800">復能活動</span>
        </div>
        <h1 className="text-[28px] font-bold text-apple-gray-900 mb-2">
          微光復能任務卡
        </h1>
        <p className="text-[15px] text-apple-gray-500 max-w-md mx-auto">
          每週挑幾項陪長輩做：站立練習、記憶遊戲、一起備餐、散步。每張卡有步驟和時間，做完打勾。
        </p>
      </div>

      <ReablementCards />
    </main>
  );
}
