/**
 * 官方來源清單（2026-12-25 逐項查證）。
 * 工具頁與雇主文章共用，數字有疑義時讓客人直接對官方原文。
 */
export const SOURCES_CHECKED_AT = "2026-12-25";

export interface OfficialSource {
  label: string;
  detail: string;
  href: string;
}

export const EMPLOYER_SOURCES: OfficialSource[] = [
  {
    label: "《雇主聘僱外國人許可及管理辦法》第 66 條",
    detail: "雙語薪資明細、記載項目、雇主保存五年（全國法規資料庫）",
    href: "https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=N0090027&flno=66",
  },
  {
    label: "勞動力發展署外國人勞動權益網",
    detail: "家事移工月薪 20,000 元、薪資明細對照範本、仲介收費上限",
    href: "https://fw.wda.gov.tw/",
  },
  {
    label: "健保署保險費負擔金額表",
    detail: "第 1 級投保金額 29,500 元：移工自付 458 元、雇主負擔 1,428 元（115 年表）",
    href: "https://www.nhi.gov.tw/",
  },
  {
    label: "1955 勞工諮詢申訴專線",
    detail: "薪資、休假、仲介收費有爭議，雇主與移工都能打，有通譯",
    href: "tel:1955",
  },
];
