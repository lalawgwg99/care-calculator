"use client";

import { useState } from "react";
import Icon, { type IconName } from "./Icon";

const STEPS = [
  {
    num: "1",
    title: "撥打長照專線 1966",
    desc: "市話免付費、手機可撥打。告知家中長輩的基本狀況。",
    tip: "建議先記下長輩的身分證字號和健保卡號。",
    icon: "phone" as IconName,
  },
  {
    num: "2",
    title: "照管專員到府評估",
    desc: "專員會在 7～14 天內到家中，用 CMS 量表評估長輩的失能等級。",
    tip: "評估當天建議主要照顧者在場，方便說明日常狀況。",
    icon: "home" as IconName,
  },
  {
    num: "3",
    title: "收到核定結果通知",
    desc: "評估完成後約 5～10 個工作天，會收到核定公文，告知等級與可用額度。",
    tip: "如果對結果有疑義，可以在 30 天內申請重新評估。",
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
    desc: "簽約後最快 3～5 天就會有照服員到府服務。每月可依需求調整服務項目。",
    tip: "記得保留服務紀錄單，每月核對帳單金額。",
    icon: "hand" as IconName,
  },
];

// 住宿式機構補助申請專屬流程
const INSTITUTION_STEPS = [
  {
    num: "1",
    title: "確認資格：CMS 4 級以上",
    desc: "先透過 1966 申請 CMS 等級評估。需達第 4 級以上（或中度以上身心障礙證明）。",
    tip: "自 112 年起已取消排富條款，不論家庭收入皆可申請。",
    icon: "checkCircle" as IconName,
  },
  {
    num: "2",
    title: "選擇合法立案機構",
    desc: "入住依法設立的住宿式長照機構（護理之家、老人福利機構、身障機構等）。",
    tip: "可上衛福部「長照服務資源地理地圖」查詢合法機構。",
    icon: "hospital" as IconName,
  },
  {
    num: "3",
    title: "按月認列，每月 $15,000",
    desc: "2026/9 新制：當月入住達該月日曆天數一半即認列 1 個月，每月補助 $15,000、全年最高 $180,000。",
    tip: "一年撥款兩次：1–8 月份 11 月底前、9–12 月份隔年 1 月底前核撥。",
    icon: "calendar" as IconName,
  },
  {
    num: "4",
    title: "機構協助申請或自行申請",
    desc: "多數機構會代為彙整資料，向縣市政府提出補助申請。也可自行向戶籍所在地的社會局申請。",
    tip: "申請需檢附入住證明、身分證件影本、金融帳戶資料。",
    icon: "clipboard" as IconName,
  },
  {
    num: "5",
    title: "審核通過、撥款入帳",
    desc: "審核約需 1～2 個月。通過後補助款直接匯入指定帳戶。",
    tip: "補助為事後申請制，通常在隔年初統一受理上年度申請。",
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
    <section className="max-w-3xl lg:max-w-4xl mx-auto px-4 py-14">
      <h2 className="text-[26px] sm:text-[30px] font-bold text-ink tracking-tight mb-2 flex items-center gap-2.5">
        <span className="text-brand"><Icon name="clipboard" size={26} /></span> 申請長照只要 5 步驟
      </h2>
      <p className="text-[15px] text-ink2 mb-6">
        從撥打電話到開始服務，通常只需要 2～4 週。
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
          <div key={`${showInstitutionPath ? 'inst' : 'home'}-${idx}`} className="flex gap-4 py-5 border-b border-hairline">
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

      {/* 1966 快速撥打：色塊帶 */}
      <section className="bg-blockgreen -mx-4 px-4 py-8 mt-10">
        <div className="max-w-3xl mx-auto">
          <p className="text-[16px] text-ink font-medium mb-4">
            不知道從何開始？撥打長照專線，專人引導你
          </p>
          <a
            href="tel:1966"
            className="inline-flex items-center gap-2 min-h-[52px] px-8 rounded-full bg-brand text-white text-[17px] font-semibold hover:bg-brandstrong transition-colors"
          >
            <Icon name="phone" size={19} /> 撥打 1966（免費）
          </a>
          <p className="text-[12px] text-ink2 mt-3">
            服務時間：週一至週五 08:30～12:00、13:30～17:30
          </p>
        </div>
      </section>

      {/* 地區照管中心 */}
      <div className="mt-6">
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
              其他縣市請撥打 1966 轉接當地照管中心
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
