import type { Metadata } from "next";
import Link from "next/link";
import { absoluteUrl, pageAlternates } from "@/lib/site";

export const metadata: Metadata = {
  title: "隱私政策｜資料只存在你的裝置",
  description:
    "CarePilot 的照顧日記、薪資單與分攤工具都只在你的裝置上運算，內容不上傳伺服器。統計只看匿名使用次數，不含姓名與金額。",
  alternates: pageAlternates("/privacy"),
  openGraph: {
    title: "隱私政策 | CarePilot 長照領航員",
    description: "資料只存在你的裝置，不上傳。",
    type: "website",
    url: absoluteUrl("/privacy"),
  },
};

export default function PrivacyPage() {
  return (
    <main className="max-w-3xl mx-auto px-4 py-10">
      <h1 className="text-[30px] font-bold text-ink mb-3">隱私政策</h1>
      <p className="text-[15px] text-ink2 leading-relaxed mb-8">
        一句話：你在這裡填的內容，只存在你自己的裝置，我們看不到。最後更新：2026-12-25。
      </p>
      {[
        ["照顧日記", "日記內容只存在這台裝置的瀏覽器（localStorage），不上傳任何伺服器。換手機或清除瀏覽器資料，日記就會消失，我們也救不回來，重要內容請自己另外備份。"],
        ["薪資單與文件包", "月薪、姓名、扣款設定只存在這台裝置，下個月自動帶入。PDF 在你的手機上直接產生，不經過伺服器。確認連結的資料只編碼在連結本身，拿到連結的人看得到月份與實領金額，請只傳給看護本人。"],
        ["家人分攤", "明細編碼在分享連結裡，沒有上傳。拿到連結的人就看得到內容，只傳給家人、不要公開貼。每月歷史只存在這台裝置。"],
        ["統計", "我們用 Google Analytics 與 Cloudflare 看匿名使用次數（哪個工具被用、哪篇文章被讀），不含姓名、金額或日記內容。聯盟連結（輔具）點擊會經過聯盟網記錄歸因。"],
        ["刪除", "清除瀏覽器網站資料，就能刪掉這台裝置上的全部紀錄（日記、薪資單設定、分攤歷史）。我們伺服器上沒有你的內容，所以沒有「申請刪除」的流程。"],
      ].map(([title, body]) => (
        <section key={title} className="border-t border-hairline py-5">
          <h2 className="text-[19px] font-bold text-ink mb-2">{title}</h2>
          <p className="text-[15px] leading-relaxed text-ink2">{body}</p>
        </section>
      ))}
      <p className="text-[15px] text-ink2 mt-6">
        有疑問，寫信到<a href="mailto:mumu9988@muse.ai" className="text-brand hover:underline underline-offset-4 mx-1">聯絡信箱</a>。
        回<Link href="/diary" className="text-brand hover:underline underline-offset-4 mx-1">照顧日記</Link>繼續記錄。
      </p>
    </main>
  );
}
