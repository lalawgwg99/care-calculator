/**
 * 2026 台灣長照與家庭財務政策單一資料來源。
 *
 * 金額只在此檔維護；頁面、計算器與結構化資料應引用這裡的常數，
 * 避免法規更新後出現同站不同答案。
 */

export const POLICY_VERSION = "2026-12-09";
// 長照 3.0 三階段上路：2025-09-01 外看家庭放寬日照/家托、BD03 擴大調費、CB01/GA09 調整；
// 2026-01-01 擴大對象（全年齡失智失能、PAC）；2026-07-01 智慧科技輔具租賃第二組生效。
// 下列日期為輔具第二組生效日，非長照 3.0 單一生效日。
export const POLICY_EFFECTIVE_DATE = "2026-07-01";

export const POLICY_SOURCES = {
  longTermCare: "https://1966.gov.tw/LTC/cp-6533-70777-207.html",
  longTermCareAmendment: "https://www.mohw.gov.tw/cp-16-82811-1.html",
  assistiveDevices: "https://1966.gov.tw/LTC/cp-6453-69940-207.html",
  longTermCareTax:
    "https://www.mof.gov.tw/singlehtml/384fb3077bb349ea973e7fc6f13b6974?cntId=194e9b645df149a98445eed9c1ee8f43",
  nationalPension: "https://www.bli.gov.tw/0013597.html",
  foreignCaregiverWage:
    "https://fw.wda.gov.tw/wda-employer/home/faq/2c95efb39c3f10e4019c4000d5ab0213",
} as const;

export type TransportRegion = "region1" | "region2" | "region3" | "region4";
export type AssistiveDeviceGroup = "group1" | "group2";

export const TRANSPORT_REGIONS: Record<
  TransportRegion,
  { label: string; monthlyQuota: number; description: string; copayGeneral: number; copayMidLow: number }
> = {
  // 部分負擔比率：《長期照顧服務申請及給付辦法》附表五（第一區 30%/10%、第二區 27%/9%、第三區 25%/8%、第四區 21%/7%）
  region1: { label: "第一區", monthlyQuota: 1680, description: "第三類自付 30%・第二類 10%・第一類 0%", copayGeneral: 0.30, copayMidLow: 0.10 },
  region2: { label: "第二區", monthlyQuota: 1840, description: "第三類自付 27%・第二類 9%・第一類 0%", copayGeneral: 0.27, copayMidLow: 0.09 },
  region3: { label: "第三區", monthlyQuota: 2000, description: "第三類自付 25%・第二類 8%・第一類 0%", copayGeneral: 0.25, copayMidLow: 0.08 },
  region4: { label: "第四區", monthlyQuota: 2400, description: "原鄉、離島等指定地區・第三類自付 21%・第二類 7%・第一類 0%", copayGeneral: 0.21, copayMidLow: 0.07 },
};

export const ASSISTIVE_DEVICE_GROUPS: Record<
  AssistiveDeviceGroup,
  { label: string; short: string; threeYearQuota: number; description: string }
> = {
  group1: {
    label: "第一組（一般輔具／居家改善）",
    short: "第一組",
    threeYearQuota: 40000,
    description: "傳統輔具購置與居家無障礙改善",
  },
  group2: {
    label: "第二組（智慧輔具租賃）",
    short: "第二組",
    threeYearQuota: 60000,
    description: "指定輔具購置、智慧輔具租賃及居家改善；適用資格以核定為準",
  },
};

export const CMS_CARE_QUOTAS = {
  1: 0,
  2: 10020,
  3: 15460,
  4: 18580,
  5: 24100,
  6: 28070,
  7: 32090,
  8: 36180,
} as const;

export const RESPITE_YEARLY_QUOTAS = {
  standard: 32340,
  highNeed: 48510,
} as const;

// 交通接送部分負擔依居住地分區（見 TRANSPORT_REGIONS），無單一全國比率，故不在此列。
export const CO_PAY_RATES = {
  general: { care: 0.16, device: 0.3 },
  midLow: { care: 0.05, device: 0.1 },
  low: { care: 0, device: 0 },
} as const;

// 部分負擔金額：依《長期照顧服務申請及給付辦法》附表五備註，小數點後無條件捨去。
// 政府補助＝額度−自付（不要用額度×補助比率四捨五入，會差 1 元）。
export function copayAmount(quota: number, rate: number): number {
  return Math.floor(quota * rate);
}

// 115 年度（2026 年所得，2027 年 5 月申報）：財政部 114-11-27 台財稅字第 11404664070 號公告。
// 70 歲加碼限本人、配偶及受扶養直系尊親屬；受扶養未成年子女免稅額同為 151,500。
export const TAX_POLICY_2026_INCOME = {
  dependentExemptionUnder70: 101000,
  dependentExemptionOver70: 151500,
  disabilityDeduction: 227000,
  longTermCareDeduction: 180000,
} as const;

export const NATIONAL_PENSION_2026 = {
  monthlyInsuredAmount: 21103,
  premiumRate: 0.105,
  generalMonthlyCopay: 1329,
} as const;

export const FOREIGN_CAREGIVER_2026 = {
  contractMonthlyWage: 20000,
  employmentStabilityFee: 2000,
  // 雇主健保費估算：29,500（115年第一級投保金額）× 5.17%（健保費率）× 60%（雇主負擔比率）× 1.56（1＋平均眷口數 0.56）≈ 1,428
  // 來源：115 年健保費負擔金額表（29,500 級距雇主負擔 1,428）＋ 2026 外勞仲介費用表（雇主負擔 1,428、移工自付 458）——2026-10-12 雙重核實，
  // 修正先前 1,473 之誤（該數以平均眷口數 0.61 計算，無官方來源依據）。
  employerNhiEstimate: 1428,
} as const;

/**
 * 外籍看護雇主成本的估算值（非法定固定金額，頁面須標示為估算，以實際繳費單為準）。
 * 核實日期：2026-10-22。
 * - 職災保險：家事移工雇主依法須投保勞工職業災害保險（111/5/1 起），費率 0.18%，
 *   115 年費用表估算約 $56/月（勞保局每 3 個月寄發繳費單，金額隨投保薪資級距變動）。
 * - 意外險：勞動契約範本要求雇主為家事移工投保 30 萬元以上意外險，市面年費約 $355–$495（2026 年仲介費用表），預設取 $400/年。
 * - 加班費：休假日出勤以月薪 ÷ 30 計算，月薪 $20,000 時為 $667/日。
 * - 仲介費（雇主）：依「私立就業服務機構收費項目及金額標準」，登記費＋介紹費合計不得超過移工第一個月薪資；
 *   服務費每名每年不得超過 $2,000，且不得預收。
 */
export const FOREIGN_CAREGIVER_ESTIMATES = {
  occupationalInsuranceMonthly: 56,
  accidentInsuranceYearly: 400,
  agencyServiceFeeYearlyCap: 2000,
} as const;

export function caregiverOvertimeDailyWage(monthlyWage: number): number {
  return Math.round(monthlyWage / 30);
}

export function getRespiteYearlyQuota(cmsLevel: number): number {
  if (cmsLevel >= 7 && cmsLevel <= 8) return RESPITE_YEARLY_QUOTAS.highNeed;
  if (cmsLevel >= 2 && cmsLevel <= 6) return RESPITE_YEARLY_QUOTAS.standard;
  return 0;
}
