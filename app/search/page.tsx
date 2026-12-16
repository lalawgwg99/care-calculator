import type { Metadata } from "next";
import ResourceSearch from "@/components/ResourceSearch";
import Icon from "@/components/Icon";
import { absoluteUrl, pageAlternates } from "@/lib/site";

export const metadata: Metadata = {
  title: "資源搜尋",
  description: "選縣市或打關鍵字，找政府服務、機構、支持團體與法律資源的電話和官網。",
  alternates: pageAlternates("/search"),
  openGraph: {
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "CarePilot 長照領航員" }],
    title: "台灣長照資源搜尋 | CarePilot 長照領航員",
    description: "用縣市或關鍵字找長照資源的聯絡方式。",
    type: "website",
    url: absoluteUrl("/search"),
  },
};

export default function SearchPage() {
  return (
    <main className="max-w-3xl lg:max-w-6xl mx-auto px-4 py-10">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 bg-amber-100 rounded-full px-4 py-2 mb-4">
          <span className="text-amber-700"><Icon name="search" size={18} /></span>
          <span className="text-[13px] font-semibold text-amber-800">資源搜尋</span>
        </div>
        <h1 className="text-[28px] font-bold text-apple-gray-900 mb-2">
          台灣長照資源搜尋
        </h1>
        <p className="text-[15px] text-apple-gray-500 max-w-md mx-auto">
          選縣市或打關鍵字（例：喘息、失智、輔具），找政府服務、機構與支持團體的電話和官網。
        </p>
      </div>

      <ResourceSearch />

      {/* Footer note */}
      <div className="mt-8 bg-amber-50 border border-amber-100 rounded-[14px] p-4 text-center">
        <p className="text-[13px] text-amber-800">
          <Icon name="megaphone" size={15} className="inline-block align-[-2px] mr-1" />資源如有異動，以各單位官網為準。要完整服務清單，打 <strong>1966</strong> 長照專線。
        </p>
      </div>
    </main>
  );
}
