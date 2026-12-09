import type { Metadata } from "next";
import { absoluteUrl, pageAlternates } from "@/lib/site";

const pathname = "/tools/dementia-sim";

export const metadata: Metadata = {
  title: "失智症溝通情境模擬｜照顧對話練習",
  description: "5 個失智照顧情境：選你的回應，看長輩壓力怎麼變、專家怎麼解析。",
  alternates: pageAlternates(pathname),
  openGraph: {
    title: "失智症溝通情境模擬",
    description: "選你的回應，看長輩壓力怎麼變、專家怎麼解析。",
    url: absoluteUrl(pathname),
  },
};

export default function DementiaSimLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
