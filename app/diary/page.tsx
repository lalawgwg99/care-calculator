import type { Metadata } from "next";
import { absoluteUrl, pageAlternates } from "@/lib/site";
import DiaryClient from "./DiaryClient";
import { webApplicationSchema } from "@/lib/structuredData";

export const metadata: Metadata = {
  title: "照顧日記",
  description:
    "每天 1 分鐘記錄長輩的食慾、精神與狀況，記一週就看得出變化。記錄只存在你的瀏覽器，不上傳到網路。",
  alternates: pageAlternates("/diary"),
  openGraph: {
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "CarePilot 長照領航員" }],
    title: "照顧日記 | CarePilot 長照領航員",
    description: "每天 1 分鐘記錄長輩狀況，記一週就看得出變化。記錄只存在你的瀏覽器。",
    type: "website",
    url: absoluteUrl("/diary"),
  },
};

export default function DiaryPage() {
  const appSchema = webApplicationSchema({
    name: "照顧日記",
    description:
      "每天 1 分鐘記錄長輩的食慾、精神與狀況，記一週就看得出變化。記錄只存在你的瀏覽器，不上傳到網路。",
    url: absoluteUrl("/diary"),
    applicationCategory: "HealthApplication",
  });

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appSchema) }} />
      <DiaryClient />
    </>
  );
}
