import type { Metadata } from "next";
import InsuranceAddon from "@/components/InsuranceAddon";
import Icon from "@/components/Icon";
import LegalNavigator from "@/components/LegalNavigator";
import { absoluteUrl, pageAlternates } from "@/lib/site";
import { webApplicationSchema } from "@/lib/structuredData";

export const metadata: Metadata = {
  title: "保險補充 & 法律引導",
  description: "輸入每月保險給付，算長照費用還差多少；下半頁列監護宣告、安養信託、遺囑的辦理步驟與要備的文件。",
  alternates: pageAlternates("/insurance"),
  openGraph: {
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "CarePilot 長照領航員" }],
    title: "保險補充與法律引導 | CarePilot 長照領航員",
    description: "輸入每月保險給付算缺口；下半頁列監護宣告、安養信託、遺囑步驟。",
    type: "website",
    url: absoluteUrl("/insurance"),
  },
};

export default function InsurancePage() {
  const appSchema = webApplicationSchema({
    name: "保險補充與法律準備",
    description: "輸入每月保險給付，算長照費用還差多少；下半頁列監護宣告、安養信託、遺囑的辦理步驟與要備的文件。",
    url: absoluteUrl("/insurance"),
  });

  return (
    <main className="max-w-3xl lg:max-w-6xl mx-auto px-4 py-10 space-y-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appSchema) }} />
      {/* Header */}
      <div className="text-center mb-2">
        <div className="inline-flex items-center gap-2 bg-blue-100 rounded-full px-4 py-2 mb-4">
          <span className="text-blue-700"><Icon name="shield" size={18} /></span>
          <span className="text-[13px] font-semibold text-blue-800">財務 & 法律規劃</span>
        </div>
        <h1 className="text-[28px] font-bold text-apple-gray-900 mb-2">
          保險補充與法律準備
        </h1>
        <p className="text-[15px] text-apple-gray-500">
          輸入你每月能領的保險給付，算長照費用還差多少；下半頁是監護宣告、安養信託、遺囑的辦理步驟。
        </p>
      </div>

      <InsuranceAddon />

      <div id="legal">
        <LegalNavigator />
      </div>
    </main>
  );
}
