"use client";

import Icon, { type IconName } from "@/components/Icon";
const TIPS = [
  {
    icon: "coffee" as IconName,
    title: "記得照顧自己",
    content: "主要照顧者的身心健康和長輩一樣重要。每天給自己至少 30 分鐘的獨處時間，就算只是喝杯咖啡也好。",
  },
  {
    icon: "phone" as IconName,
    title: "善用喘息服務",
    content: "政府的第四包「喘息服務」就是為了讓你休息而設計的。CMS 2～6 級每年有 $32,340 的額度，可以申請臨時替代照顧。",
  },
  {
    icon: "users" as IconName,
    title: "建立支持網絡",
    content: "加入當地的家庭照顧者支持團體。許多縣市的家庭照顧者關懷總會（0800-507-272）都有免費諮詢和支持活動。",
  },
  {
    icon: "note" as IconName,
    title: "做好財務紀錄",
    content: "每月記錄長照相關支出，有助於核對帳單與準備報稅資料；符合資格者的長照特別扣除額已提高為每人每年 18 萬元，但仍有排富限制。",
  },
];

export default function CaregiverTips() {
  return (
    <section className="bg-blockwarm">
      <div className="max-w-3xl lg:max-w-4xl mx-auto px-4 py-12">
        <h2 className="text-[26px] sm:text-[30px] font-bold text-ink tracking-tight mb-2 flex items-center gap-2.5">
          <span className="text-brand"><Icon name="heart" size={26} /></span> 給照顧者的溫柔提醒
        </h2>
        <p className="text-[15px] text-ink2 mb-6">
          照顧長輩的同時，也請好好照顧自己。
        </p>

        {/* 1925 安心專線 */}
        <a
          href="tel:1925"
          className="flex items-center gap-4 min-h-[72px] py-3 border-y border-hairline group"
        >
          <span className="text-apple-blue shrink-0"><Icon name="heart" size={30} /></span>
          <span className="flex-1 min-w-0">
            <span className="block text-[16px] font-bold text-ink">照顧者心理支援熱線</span>
            <span className="block text-[13px] text-ink2 leading-relaxed">
              感到情緒崩潰、無法入睡或難以繼續照顧時，請撥打
              <strong className="text-apple-blue"> 安心專線 1925</strong>（24 小時 · 免付費）
            </span>
          </span>
          <span className="shrink-0 inline-flex items-center min-h-[44px] px-5 rounded-full text-[14px] font-bold text-white bg-apple-blue group-hover:opacity-90 transition-opacity">
            撥打 1925
          </span>
        </a>

        <div>
          {TIPS.map((tip, idx) => (
            <div key={idx} className="flex items-start gap-4 py-5 border-b border-hairline last:border-b-0">
              <span className="text-brand shrink-0 mt-0.5"><Icon name={tip.icon} size={26} /></span>
              <div>
                <h3 className="text-[16px] font-bold text-ink mb-1">{tip.title}</h3>
                <p className="text-[14px] text-ink2 leading-relaxed">{tip.content}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
