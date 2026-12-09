"use client";

import { useState } from "react";
import Icon from "./Icon";

const FAQ_ITEMS = [
  {
    q: "什麼是長照 2.0 / 3.0？跟我有什麼關係？",
    a: "長照是政府給失能、失智者的照顧服務。長照 3.0 分三階段上路：2025 年 9 月放寬外看家庭使用日照與家托，2026 年 1 月擴大對象（全年齡失智失能、急性後期照護），2026 年 7 月智慧科技輔具租賃第二組上路。能不能申請、補助多少，照管中心依 CMS 等級、身分、服務項目核定。",
  },
  {
    q: "我要怎麼申請長照服務？",
    a: "打 1966（前 5 分鐘免費）。專員到府評等級、訂照顧計畫，再安排簽約。從打電話到開始服務，一般經驗約 2～4 週（視各縣市案量而定）。詳細步驟見「申請長照只要 5 步驟」。",
  },
  {
    q: "CMS 等級是什麼？要怎麼知道長輩是幾級？",
    a: "CMS 是評失能程度的量表，1～8 級，級數越高、補助越多。你不用自己判斷，打 1966 就有人到府評。本站可先快速預估。",
  },
  {
    q: "聘外籍看護還能申請長照補助嗎？",
    a: "可以。照顧及專業服務用原額度的 30%，不能用一般居家服務。2025 年 9 月起，原額度內可用日間照顧或家庭托顧。交通、輔具與無障礙評估、外籍看護休假時的喘息服務，符合資格也能申請。",
  },
  {
    q: "長照補助的「四包錢」是什麼意思？",
    a: "四包是：1 照顧及專業服務、2 交通接送、3 輔具及居家無障礙改善、4 喘息服務。交通每月 1,680～2,400 元，看居住地。輔具從 2026 年 7 月起分每 3 年 4 萬元、6 萬元兩組，資格由照管中心核定。",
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
    <section className="max-w-3xl lg:max-w-4xl mx-auto px-4 py-10">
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
