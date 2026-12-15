import {
  ASSISTIVE_DEVICE_GROUPS,
  CMS_CARE_QUOTAS,
  CO_PAY_RATES,
  POLICY_VERSION,
  TRANSPORT_REGIONS,
  getRespiteYearlyQuota,
  type AssistiveDeviceGroup,
  type TransportRegion,
} from "@/lib/policyData";

/**
 * lib/careLogic.ts
 * 長照 3.0 核心計算邏輯
 * 
 * 這是最核心、最容易出錯的「長照四包錢法規與計算邏輯」
 * 中央政策金額集中於 policyData，實際資格與服務仍以照管中心核定為準。
 */

export type CMSLevel = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
export type IncomeStatus = 'general' | 'mid-low' | 'low';
export type CareType = 'home-care' | 'day-care' | 'foreign-caregiver' | 'institution';

/** 單一包錢的明細：額度＝政府補助＋你自己出的那份（部分負擔） */
export interface PackageBreakdown {
  quota: number;
  subsidy: number; // 政府出多少
  copay: number;   // 你自己出多少
}

export interface CareResult {
  totalSubsidyMonthly: number;  // 政府每月出多少
  outOfPocketMonthly: number;   // 民眾每月自付額
  hasTransportation: boolean;   // 是否有交通接送資格
  assistiveDeviceQuota: number; // 輔具額度 (3年一次)
  transportQuotaMonthly: number;
  transportRegion: TransportRegion;
  assistiveDeviceGroup: AssistiveDeviceGroup;
  policyVersion: string;
  /**
   * 四包錢逐包明細（呈現用，數字與上面總額同一套計算）：
   * care／transport 為每月；respiteMonthly 為年額度按月攤算（年額度另見 respiteYearlyQuota）；
   * assistive 為 3 年額度。住宿機構不適用四包錢，四包皆為 0。
   */
  breakdown: {
    care: PackageBreakdown;
    transport: PackageBreakdown;
    respiteMonthly: PackageBreakdown;
    respiteYearlyQuota: number;
    assistive: PackageBreakdown;
  };
}

export interface CareCalculationOptions {
  transportRegion?: TransportRegion;
  assistiveDeviceGroup?: AssistiveDeviceGroup;
  /** 住宿式機構用：2023/1/1 前已入住的既有住民（CMS 未達 4 級，每月 $5,000） */
  isExistingResident?: boolean;
  /** 住宿式機構用：領有中度以上身心障礙證明（可替代 CMS 4 級資格，每月 $15,000） */
  hasModerateDisabilityCert?: boolean;
}

/**
 * 2026 長照 3.0 第一包錢：照顧及專業服務 (每月額度)
 * 
 * 資料來源：衛生福利部長期照顧司
 * 最後核對：2026-07-22
 */
const CMS_QUOTAS: Record<CMSLevel, number> = CMS_CARE_QUOTAS;

/**
 * 身份自負額比例
 * 
 * base: 第一包（照顧服務）與第四包（喘息服務）的自負比例
 * 第二包（交通接送）自負比例依 TRANSPORT_REGIONS 各區 copayGeneral/copayMidLow 計算，不在此表。
 * device: 第三包（輔具及無障礙改造）的自負比例
 */
const CARE_CO_PAY_RATES: Record<IncomeStatus, { base: number; device: number }> = {
  'general': { base: CO_PAY_RATES.general.care, device: CO_PAY_RATES.general.device },
  'mid-low': { base: CO_PAY_RATES.midLow.care, device: CO_PAY_RATES.midLow.device },
  'low': { base: CO_PAY_RATES.low.care, device: CO_PAY_RATES.low.device },
};

/**
 * 核心計算函數：長照 3.0 財務試算
 * 
 * @param cmsLevel - 失能等級 (1-8)
 * @param incomeStatus - 收入身份 ('general' | 'mid-low' | 'low')
 * @param careType - 照顧方式 ('home-care' | 'day-care' | 'foreign-caregiver' | 'institution')
 * @returns CareResult - 包含政府補助、自付額、交通接送資格、輔具額度
 * 
 * @example
 * ```typescript
 * const result = calculateCareBudget(5, 'general', 'home-care');
 * console.log(result.totalSubsidyMonthly); // 政府每月補助
 * console.log(result.outOfPocketMonthly);  // 民眾每月自付額
 * ```
 */
export function calculateCareBudget(
  cmsLevel: CMSLevel,
  incomeStatus: IncomeStatus,
  careType: CareType,
  options: CareCalculationOptions = {}
): CareResult {
  const transportRegion = options.transportRegion ?? "region1";
  const assistiveDeviceGroup = options.assistiveDeviceGroup ?? "group1";
  const transportQuotaMonthly = TRANSPORT_REGIONS[transportRegion].monthlyQuota;
  // ========================================================================
  // 特殊情況 1：全日型住宿機構
  // ========================================================================
  // 住宿式機構不適用長照四包錢，改用「住宿式服務機構使用者補助方案」
  // 2026-09-10 行政院拍板調增（追溯 2026/01/01，09/14 開放申請）：
  //   - CMS 4 級以上（或領有中度以上身心障礙證明）：每月 $15,000，全年最高 $180,000
  //   - 既有住民（2023/1/1 前已入住、未達 CMS 4 級）：每月 $5,000
  //   - 實際撥款以當月自付住宿費為上限（本站以平均月費 45,000 估算，高於補助故不觸發上限）
  //   - 認列改為「按月認列」：當月實際入住達日曆天數 1/2 以上即認列 1 個月（不再需要全年累積 180 天）
  //   - 撥款週期改為一年 2 次：第一期（1–8 月）11 月底前撥付；第二期（9–12 月）隔年 1 月底前撥付
  //   - 資料來源：行政院 2026-09-10 記者會（中央社／華視／經濟日報）、衛福部
  if (careType === 'institution') {
    const qualifiesFull = cmsLevel >= 4 || options.hasModerateDisabilityCert === true;
    const institutionMonthlySubsidy = qualifiesFull
      ? 15000
      : options.isExistingResident === true ? 5000 : 0;
    const avgMonthlyFee = 45000; // 全國機構平均月費（含三餐、護理費）
    const outOfPocketInstitution = Math.max(0, avgMonthlyFee - institutionMonthlySubsidy);
    return {
      totalSubsidyMonthly: institutionMonthlySubsidy,
      outOfPocketMonthly: outOfPocketInstitution,
      hasTransportation: false,
      assistiveDeviceQuota: 0,
      transportQuotaMonthly: 0,
      transportRegion,
      assistiveDeviceGroup,
      policyVersion: POLICY_VERSION,
      breakdown: {
        care: { quota: 0, subsidy: 0, copay: 0 },
        transport: { quota: 0, subsidy: 0, copay: 0 },
        respiteMonthly: { quota: 0, subsidy: 0, copay: 0 },
        respiteYearlyQuota: 0,
        assistive: { quota: 0, subsidy: 0, copay: 0 },
      },
    };
  }

  // ========================================================================
  // 第一包：照顧及專業服務 (每月額度)
  // ========================================================================
  let baseQuota = CMS_QUOTAS[cmsLevel];
  const rates = CARE_CO_PAY_RATES[incomeStatus];
  // 第二包（交通接送）部分負擔依居住地分區：第一區 30%/10%、第二區 27%/9%、第三區 25%/8%、第四區 21%/7%
  const transportCopayRate = incomeStatus === 'low' ? 0
    : incomeStatus === 'mid-low' ? TRANSPORT_REGIONS[transportRegion].copayMidLow
    : TRANSPORT_REGIONS[transportRegion].copayGeneral;

  // 特殊情況 2：外籍看護工
  // 聘僱外籍看護工時，第一包錢額度僅剩 30%（114/9/1 起放寬：額度內可用日間照顧、家庭托顧，不再僅限專業服務）
  if (careType === 'foreign-caregiver') {
    baseQuota = baseQuota * 0.3;
  }

  // 部分負擔捨入：依《長期照顧服務申請及給付辦法》附表五備註「小數點後無條件捨去」，
  // 逐包捨去自付額，補助＝額度－自付（不用四捨五入，避免與官方結算差 1 元）
  const copayOf = (quota: number, rate: number) => Math.floor(quota * rate);
  const subsidyOf = (quota: number, rate: number) => quota - copayOf(quota, rate);

  // 計算第一包錢的補助與自付額
  const subsidyCare = subsidyOf(baseQuota, rates.base);
  const outOfPocketCare = copayOf(baseQuota, rates.base);

  // ========================================================================
  // 第二包：交通接送服務 (每月額度)
  // ========================================================================
  // 給付條件：CMS 第 2 級 (含) 以上（衛福部 111 年 2 月 1 日起放寬；放寬前為第 4 級以上）
  // 依居住地鄉鎮分為四區：每月 $1,680 / $1,840 / $2,000 / $2,400
  let subsidyTransport = 0;
  let outOfPocketTransport = 0;
  const hasTransport = cmsLevel >= 2;

  if (hasTransport) {
    const transportQuota = transportQuotaMonthly;
    subsidyTransport = subsidyOf(transportQuota, transportCopayRate);
    outOfPocketTransport = copayOf(transportQuota, transportCopayRate);
  }

  // ========================================================================
  // 第四包：喘息服務 (年額攤提到每月)
  // ========================================================================
  // CMS 第 2-6 級：每年 $32,340
  // CMS 第 7-8 級：每年 $48,510
  const respiteQuotaYearly = getRespiteYearlyQuota(cmsLevel);

  const respiteQuotaMonthly = respiteQuotaYearly / 12;
  const subsidyRespite = subsidyOf(respiteQuotaMonthly, rates.base);
  const outOfPocketRespite = copayOf(respiteQuotaMonthly, rates.base);

  // ========================================================================
  // 總結每月費用（自付逐包捨去後加總；補助加總後捨去小數，維持整數元）
  // ========================================================================
  const totalSubsidyMonthly = Math.floor(
    subsidyCare + subsidyTransport + subsidyRespite
  );
  const outOfPocketMonthly =
    outOfPocketCare + outOfPocketTransport + outOfPocketRespite;

  // ========================================================================
  // 第三包：輔具及居家無障礙環境改善 (三年額度)
  // ========================================================================
  // 給付條件：CMS 第 2 級 (含) 以上
  // 2026-07-01 起可依核定選擇第一組 4 萬或第二組 6 萬。
  const assistiveDeviceQuota = cmsLevel >= 2
    ? ASSISTIVE_DEVICE_GROUPS[assistiveDeviceGroup].threeYearQuota
    : 0;
  // 輔具自付：第一組一般戶 30%（40,000 額度自己出 12,000），同樣無條件捨去
  const outOfPocketAssistive = copayOf(assistiveDeviceQuota, rates.device);
  const subsidyAssistive = assistiveDeviceQuota - outOfPocketAssistive;

  return {
    totalSubsidyMonthly,
    outOfPocketMonthly,
    hasTransportation: hasTransport,
    assistiveDeviceQuota,
    transportQuotaMonthly: hasTransport ? transportQuotaMonthly : 0,
    transportRegion,
    assistiveDeviceGroup,
    policyVersion: POLICY_VERSION,
    breakdown: {
      care: { quota: baseQuota, subsidy: subsidyCare, copay: outOfPocketCare },
      transport: {
        quota: hasTransport ? transportQuotaMonthly : 0,
        subsidy: subsidyTransport,
        copay: outOfPocketTransport,
      },
      respiteMonthly: {
        quota: respiteQuotaMonthly,
        subsidy: subsidyRespite,
        copay: outOfPocketRespite,
      },
      respiteYearlyQuota: respiteQuotaYearly,
      assistive: {
        quota: assistiveDeviceQuota,
        subsidy: subsidyAssistive,
        copay: outOfPocketAssistive,
      },
    },
  };
}

/**
 * 輔助函數：驗證 CMS 等級是否有效
 */
export function isValidCMSLevel(level: number): level is CMSLevel {
  return level >= 1 && level <= 8 && Number.isInteger(level);
}

/**
 * 輔助函數：驗證收入身份是否有效
 */
export function isValidIncomeStatus(status: string): status is IncomeStatus {
  return ['general', 'mid-low', 'low'].includes(status);
}

/**
 * 輔助函數：驗證照顧方式是否有效
 */
export function isValidCareType(type: string): type is CareType {
  return ['home-care', 'day-care', 'foreign-caregiver', 'institution'].includes(type);
}

/**
 * 輔助函數：取得 CMS 等級的中文名稱
 */
export function getCMSLevelName(level: CMSLevel): string {
  const names: Record<CMSLevel, string> = {
    1: '未失能',
    2: '輕度失能',
    3: '中度失能',
    4: '中度失能',
    5: '重度失能',
    6: '重度失能',
    7: '極重度失能',
    8: '極重度失能',
  };
  return names[level];
}

/**
 * 輔助函數：取得收入身份的中文名稱
 */
export function getIncomeStatusName(status: IncomeStatus): string {
  const names: Record<IncomeStatus, string> = {
    // 給付辦法第 14 條長照身分別：第一類＝列冊低收入戶、中低收入戶或領
    // 中低收入老人生活津貼第 1 款者（免部分負擔）；第二類＝領中低收入
    // 老人生活津貼第 2 款或身心障礙者生活補助者；第三類＝其他（一般戶）。
    'general': '第三類（一般戶）',
    'mid-low': '第二類（中低老人津貼／身障生活補助）',
    'low': '第一類（列冊低收、中低收）',
  };
  return names[status];
}

/**
 * 輔助函數：取得照顧方式的中文名稱
 */
export function getCareTypeName(type: CareType): string {
  const names: Record<CareType, string> = {
    'home-care': '居家照顧',
    'day-care': '日間照顧',
    'foreign-caregiver': '請外籍看護',
    'institution': '住宿式機構',
  };
  return names[type];
}
