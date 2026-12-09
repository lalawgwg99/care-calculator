"use client";

import Icon, { type IconName } from "@/components/Icon";
const TIPS = [
  {
    icon: "coffee" as IconName,
    title: "記得照顧自己",
    content: "每天留至少 30 分鐘給自己，喝杯咖啡也好。",
  },
  {
    icon: "phone" as IconName,
    title: "善用喘息服務",
    content: "第四包「喘息服務」可申請臨時替代照顧。CMS 2～6 級每年 $32,340。",
  },
  {
    icon: "users" as IconName,
    title: "找支持團體",
    content: "打家庭照顧者關懷總會 0800-507-272，免費諮詢，也有團體活動可參加。",
  },
  {
    icon: "note" as IconName,
    title: "做好財務紀錄",
    content: "每月記下長照支出，對帳、報稅都用得到。符合資格者，長照特別扣除額每人每年 18 萬元，有排富限制。滿 80 歲免巴氏量表聘外看者，仍須符合衛福部公告的身心失能標準，才能列報這 18 萬。",
  },
];

export default function CaregiverTips() {
  return (
    <section className="bg-blockwarm">
      <div className="max-w-3xl lg:max-w-4xl mx-auto px-4 py-10">
        <h2 className="text-[26px] sm:text-[30px] font-bold text-ink tracking-tight mb-2 flex items-center gap-2.5">
          <span className="text-brand"><Icon name="heart" size={26} /></span> 給照顧者的提醒
        </h2>
        <p className="text-[15px] text-ink2 mb-5">
          喘息、支持、記帳，挑你現在需要的看。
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
              情緒崩潰、睡不著、快撐不下去，打
              <strong className="text-apple-blue"> 安心專線 1925</strong>（24 小時 · 免付費）
            </span>
          </span>
          <span className="shrink-0 inline-flex items-center min-h-[44px] px-5 rounded-full text-[14px] font-bold text-white bg-apple-blue group-hover:opacity-90 transition-opacity">
            打 1925
          </span>
        </a>

        <div>
          {TIPS.map((tip, idx) => (
            <div key={idx} className="flex items-start gap-4 py-4 border-b border-hairline last:border-b-0">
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
