"use client";

import { useState } from "react";
import Icon, { type IconName } from "./Icon";

const STEPS = [
  {
    num: "1",
    title: "打長照專線 1966",
    desc: "市話免付費，手機也能打。告知家中長輩的基本狀況。",
    tip: "建議先記下長輩的身分證字號和健保卡號。",
    icon: "phone" as IconName,
  },
  {
    num: "2",
    title: "照管專員到府評估",
    desc: "專員一般約 7～14 個工作天內到家中（視各縣市照管中心案量而定），用 CMS 量表評估長輩的失能等級。",
    tip: "評估當天建議主要照顧者在場，方便說明日常狀況。",
    icon: "home" as IconName,
  },
  {
    num: "3",
    title: "收到核定結果通知",
    desc: "評估完成後一般約 5～10 個工作天會收到核定公文（經驗預估，視各縣市作業進度），告知等級與可用額度。",
    tip: "有疑義，向照管中心提出申復或申請重新評估（部分縣市訂有 30 日申復期）。",
    icon: "note" as IconName,
  },
  {
    num: "4",
    title: "與服務單位簽約",
    desc: "照管專員會推薦合適的長照服務單位（居服中心、日照中心等），協助你簽約。",
    tip: "可以先參觀 2～3 間單位，選擇服務態度最好的那間。",
    icon: "pen" as IconName,
  },
  {
    num: "5",
    title: "開始接受服務",
    desc: "簽約後一般約 3～5 天會有照服員到府服務（視機構人力安排）。每月可依需求調整服務項目。",
    tip: "記得保留服務紀錄單，每月核對帳單金額。",
    icon: "hand" as IconName,
  },
];

// 住宿式機構補助申請專屬流程
const INSTITUTION_STEPS = [
  {
    num: "1",
    title: "確認資格：CMS 4 級以上",
    desc: "先打 1966 申請 CMS 評估。需達第 4 級以上（或中度以上身心障礙證明）。",
    tip: "112 年起取消排富，收入多少都能申請。",
    icon: "checkCircle" as IconName,
  },
  {
    num: "2",
    title: "選擇合法立案機構",
    desc: "住宿式的都算：護理之家、老人福利機構、身障機構。",
    tip: "可上衛福部「長照服務資源地理地圖」查詢合法機構。",
    icon: "hospital" as IconName,
  },
  {
    num: "3",
    title: "按月認列，每月 $15,000",
    desc: "2026/9 新制：當月住滿該月天數一半，就算 1 個月。全年最高 $180,000。",
    tip: "按月認列、一年分兩期檢核撥付，實際入帳依各縣市審核進度；115 年度受理至 12 月 16 日。",
    icon: "calendar" as IconName,
  },
  {
    num: "4",
    title: "機構協助申請或自行申請",
    desc: "多數機構會幫你送件給縣市政府。你也可以自己向戶籍地社會局申請。",
    tip: "申請需檢附入住證明、身分證件影本、金融帳戶資料。",
    icon: "clipboard" as IconName,
  },
  {
    num: "5",
    title: "審核通過、撥款入帳",
    desc: "審核約需 1～2 個月。通過後補助款直接匯入指定帳戶。",
    tip: "補助是事後申請，通常隔年初統一受理去年的。",
    icon: "coins" as IconName,
  },
];

// 各縣市照管中心聯絡資訊
const REGIONAL_CONTACTS = [
  { region: "台北市", phone: "02-2597-5202", center: "台北市長期照顧管理中心" },
  { region: "新北市", phone: "02-2960-3456", center: "新北市長期照顧管理中心" },
  { region: "桃園市", phone: "03-332-1328", center: "桃園市長期照顧管理中心" },
  { region: "台中市", phone: "04-2515-2888", center: "台中市長期照顧管理中心" },
  { region: "台南市", phone: "06-293-1232", center: "台南市長期照顧管理中心" },
  { region: "高雄市", phone: "07-713-4000", center: "高雄市長期照顧管理中心" },
];

export default function ApplicationGuide() {
  const [showInstitutionPath, setShowInstitutionPath] = useState(false);
  const [showRegionalContacts, setShowRegionalContacts] = useState(false);

  const currentSteps = showInstitutionPath ? INSTITUTION_STEPS : STEPS;

  return (
    <section className="max-w-3xl lg:max-w-4xl mx-auto px-4 py-10">
      <h2 className="text-[26px] sm:text-[30px] font-bold text-ink tracking-tight mb-2 flex items-center gap-2.5">
        <span className="text-brand"><Icon name="clipboard" size={26} /></span> 申請長照只要 5 步驟
      </h2>
      <p className="text-[15px] text-ink2 mb-5">
        從打電話到開始服務，一般經驗約 2～4 週，實際視各縣市照管中心案量與機構人力而定。
      </p>

      {/* 切換：一般申請 vs 機構補助（文字分頁） */}
      <div className="flex gap-6 border-b border-hairline mb-2" role="tablist" aria-label="申請類型">
        <button
          onClick={() => setShowInstitutionPath(false)}
          role="tab"
          aria-selected={!showInstitutionPath}
          className={`min-h-[48px] text-[15px] font-semibold border-b-2 -mb-px transition-colors ${
            !showInstitutionPath ? "text-brand border-brand" : "text-ink2 border-transparent hover:text-ink"
          }`}
        >
          居家／日照申請
        </button>
        <button
          onClick={() => setShowInstitutionPath(true)}
          role="tab"
          aria-selected={showInstitutionPath}
          className={`min-h-[48px] text-[15px] font-semibold border-b-2 -mb-px transition-colors ${
            showInstitutionPath ? "text-brand border-brand" : "text-ink2 border-transparent hover:text-ink"
          }`}
        >
          住宿式機構補助
        </button>
      </div>

      <div>
        {currentSteps.map((step, idx) => (
          <div key={`${showInstitutionPath ? 'inst' : 'home'}-${idx}`} className="flex gap-4 py-4 border-b border-hairline">
            <span className="text-[28px] font-bold text-brand leading-none shrink-0 w-8" aria-hidden="true">{step.num}</span>
            <div className="flex-1 min-w-0">
              <h3 className="text-[17px] font-bold text-ink mb-1 flex items-center gap-2">
                <span className="text-ink3"><Icon name={step.icon} size={20} /></span>
                {step.title}
              </h3>
              <p className="text-[14px] text-ink2 leading-relaxed mb-2">{step.desc}</p>
              <p className="text-[13px] text-ink2 leading-relaxed">
                <Icon name="bulb" size={14} className="inline-block mr-1 align-[-2px] text-brand" /> <strong className="text-ink">小提醒：</strong>{step.tip}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* 1966 快速撥號：色塊帶 */}
      <section className="bg-blockgreen -mx-4 px-4 py-7 mt-8">
        <div className="max-w-3xl mx-auto">
          <p className="text-[16px] text-ink font-medium mb-3">
            不知道從哪開始？先打這支
          </p>
          <a
            href="tel:1966"
            className="inline-flex items-center gap-2 min-h-[52px] px-8 rounded-full bg-brand text-white text-[17px] font-semibold hover:bg-brandstrong transition-colors"
          >
            <Icon name="phone" size={19} /> 打 1966（前 5 分鐘免費）
          </a>
          <p className="text-[12px] text-ink2 mt-3">
            服務時間：週一至週五 08:30～12:00、13:30～17:30
          </p>
        </div>
      </section>

      {/* 地區照管中心 */}
      <div className="mt-5">
        <button
          onClick={() => setShowRegionalContacts(!showRegionalContacts)}
          aria-expanded={showRegionalContacts}
          className="w-full flex items-center justify-between min-h-[56px] border-b border-hairline"
        >
          <span className="flex items-center gap-2 text-[16px] font-bold text-ink">
            <span className="text-brand"><Icon name="pin" size={20} /></span>
            各縣市照管中心聯絡電話
          </span>
          <span className={`text-ink3 text-[22px] transition-transform duration-300 ${showRegionalContacts ? "rotate-45" : ""}`} aria-hidden="true">+</span>
        </button>
        {showRegionalContacts && (
          <div>
            {REGIONAL_CONTACTS.map((contact) => (
              <div key={contact.region} className="flex items-center justify-between gap-4 min-h-[56px] border-b border-hairline">
                <div>
                  <div className="text-[15px] font-semibold text-ink">{contact.region}</div>
                  <div className="text-[12px] text-ink2">{contact.center}</div>
                </div>
                <a
                  href={`tel:${contact.phone.replace(/-/g, '')}`}
                  className="inline-flex items-center min-h-[44px] text-[15px] font-bold text-brand tabular-nums hover:underline underline-offset-4 shrink-0"
                >
                  {contact.phone}
                </a>
              </div>
            ))}
            <p className="text-[12px] text-ink3 mt-3">
              其他縣市請打 1966 轉接當地照管中心
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
