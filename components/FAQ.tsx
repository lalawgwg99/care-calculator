"use client";

import { useState } from "react";
import Icon from "./Icon";
import { faqPageSchema } from "@/lib/structuredData";

const FAQ_ITEMS = [
  {
    q: "什麼是長照 2.0 / 3.0？跟我有什麼關係？",
    a: "長照就是政府出錢，幫忙照顧失能、失智的長輩。3.0 是新版，分三階段上路：2025 年 9 月，請外看的家庭也能用日照和家托；2026 年 1 月，能申請的人變多；2026 年 7 月，智慧輔具租賃第二組上路。你家能不能申請、補助多少，由照管中心（負責評估和核定補助的單位）評估後決定。",
  },
  {
    q: "舉個例子，CMS 第 4 級一般家庭每月補助多少？",
    a: "第 4 級是中度失能。照顧服務額度每月 18,580 元，一般家庭（第三類）政府補助 15,608 元、自己出 2,972 元。四包錢全部用滿的話，政府每月補助合計約 19,048 元，你家自己出約 3,907 元。等級和身分不同，數字就不一樣，上面回答 3 個問題就能算你家的。",
  },
  {
    q: "我要怎麼申請長照服務？",
    a: "打 1966（前 5 分鐘免費）。專員到府評等級、訂照顧計畫，再安排簽約。從打電話到開始服務，一般經驗約 2～4 週（視各縣市案量而定）。詳細步驟見「申請長照只要 5 步驟」。",
  },
  {
    q: "CMS 等級是什麼？要怎麼知道長輩是幾級？",
    a: "CMS 是失能等級，1 到 8 級。數字越大，代表需要人幫忙的地方越多，補助也越多。你不用自己判斷，打 1966 就有人到家裡評。想先有個底，這站可以先幫你估。",
  },
  {
    q: "聘外籍看護還能申請長照補助嗎？",
    a: "可以。照顧及專業服務用原額度的 30%，不能用一般居家服務。2025 年 9 月起，原額度內可用日間照顧或家庭托顧。交通、輔具與無障礙評估、外籍看護休假時的喘息服務，符合資格也能申請。",
  },
  {
    q: "長照補助的「四包錢」是什麼意思？",
    a: "政府的補助分四包，每包用途不一樣。第一包照顧服務：照服員到家幫忙，或去日照中心。第二包交通接送：去醫院、去日照的接送車，每月 1,680～2,400 元，看你住哪。第三包輔具：輪椅、扶手這類，2026 年 7 月起分每 3 年 4 萬、6 萬兩組。第四包喘息：讓照顧的家人休息，換別人來顧幾天。能不能用，由照管中心核定。",
  },
  {
    q: "家裡兄弟姊妹很多，費用怎麼分攤？",
    a: "試算完，到「5 年財務報表」用「家庭分攤」，填人數就自動算每人每月分攤多少。",
  },
  {
    q: "等待評估期間，照顧怎麼辦？有什麼過渡方案？",
    a: "等服務開始前，先這樣撐：1 請醫院社工師辦「出院準備銜接長照」；2 自費找居服員（不用長照資格，機構可直接約）；3 打家庭照顧者關懷總會 0800-507-272 問緊急喘息；4 問日照中心有沒有「評估前短期體驗」。",
  },
  {
    q: "對 CMS 評估結果不滿意，可以怎麼做？",
    a: "對等級有異議，先向縣市照管中心提出申復或申請重新評估（部分縣市如高雄市訂有 30 日申復期），免費。先備好：最新醫師診斷書、日常哪裡做不到（像無法自行如廁、要人攙扶才能站立）、生活照片或影片。若對核定公文不服，依公文教示向原核定主管機關（多數縣市為衛生局或長照中心）提起訴願。",
  },
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section className="max-w-3xl lg:max-w-6xl mx-auto px-4 py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqPageSchema(FAQ_ITEMS)) }} />
      <h2 className="text-[26px] sm:text-[30px] font-bold text-ink tracking-tight mb-2 flex items-center gap-2.5">
        <span className="text-brand"><Icon name="chat" size={26} /></span> 常見問題
      </h2>
      <p className="text-[15px] text-ink2 mb-5">
        家屬最常問的，都在這裡。
      </p>

      <div>
        {FAQ_ITEMS.map((item, idx) => (
          <div key={idx} className="border-b border-hairline">
            <button
              onClick={() => setOpenIndex(openIndex === idx ? null : idx)}
              aria-expanded={openIndex === idx}
              className="w-full flex items-center justify-between gap-4 min-h-[60px] py-3 text-left"
              style={{ WebkitTapHighlightColor: "transparent" }}
            >
              <span className="text-[16px] font-semibold text-ink leading-snug">
                {item.q}
              </span>
              <span
                className={`text-[22px] text-ink3 shrink-0 transition-transform duration-300 ${
                  openIndex === idx ? "rotate-45" : ""
                }`}
                aria-hidden="true"
              >
                +
              </span>
            </button>
            <div
              className={`overflow-hidden transition-all duration-300 ease-in-out ${
                openIndex === idx ? "max-h-[500px] opacity-100" : "max-h-0 opacity-0"
              }`}
            >
              <p className="text-[15px] text-ink2 leading-relaxed pb-4">
                {item.a}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
