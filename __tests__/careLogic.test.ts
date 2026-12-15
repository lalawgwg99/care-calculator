/**
 * 核心計算邏輯測試 - careLogic.ts
 * 
 * 這是最重要的測試文件，確保長照四包錢的計算邏輯 100% 正確
 * 所有測試案例都基於 2026 年台灣長照 3.0 的真實法規
 */

import {
  calculateCareBudget,
  isValidCMSLevel,
  isValidIncomeStatus,
  isValidCareType,
  getCMSLevelName,
  getIncomeStatusName,
  getCareTypeName,
  type CMSLevel,
  type IncomeStatus,
  type CareType,
} from '@/lib/careLogic';

describe('careLogic 核心計算邏輯測試', () => {
  describe('calculateCareBudget - 基本計算', () => {
    test('CMS 第 2 級，一般戶，居家照顧', () => {
      const result = calculateCareBudget(2, 'general', 'home-care');

      // 第一包：$10,020，自負 16% = $1,603，補助 = $8,417
      // 第二包（預設第一區）：$1,680，自負 30% = $504，補助 = $1,176（111/2/1 起 CMS 2 級即可申請）
      // 第四包：$32,340/12 = $2,695，自負 16% = $431，補助 = $2,264
      // 總補助：$8,417 + $1,176 + $2,264 = $11,857
      // 總自付：$1,603 + $504 + $431 = $2,538

      expect(result.totalSubsidyMonthly).toBe(11857);
      expect(result.outOfPocketMonthly).toBe(2538);
      expect(result.hasTransportation).toBe(true);
      expect(result.assistiveDeviceQuota).toBe(40000);
    });

    test('CMS 第 5 級，一般戶，居家照顧', () => {
      const result = calculateCareBudget(5, 'general', 'home-care');

      // 第一包：$24,100，自負 16% = $3,856，補助 = $20,244
      // 第二包（預設第一區）：$1,680，自負 30% = $504，補助 = $1,176
      // 第四包：$32,340/12 = $2,695，自付 floor($431.2) = $431，補助 = $2,264
      // 總補助：$20,244 + $1,176 + $2,264 = $23,684
      // 總自付：$3,856 + $504 + $431 = $4,791

      expect(result.totalSubsidyMonthly).toBe(23684);
      expect(result.outOfPocketMonthly).toBe(4791);
      expect(result.hasTransportation).toBe(true);
      expect(result.assistiveDeviceQuota).toBe(40000);
    });

    test('CMS 第 8 級，一般戶，居家照顧', () => {
      const result = calculateCareBudget(8, 'general', 'home-care');

      // 部分負擔依附表五備註無條件捨去（逐包捨去，補助＝額度－自付）
      // 第一包：$36,180，自付 floor($5,788.8) = $5,788，補助 = $30,392
      // 第二包（預設第一區）：$1,680，自付 30% = $504，補助 = $1,176
      // 第四包：$48,510/12 = $4,042.5，自付 floor($646.8) = $646，補助 = $3,396.5
      // 總補助：floor($30,392 + $1,176 + $3,396.5) = $34,964
      // 總自付：$5,788 + $504 + $646 = $6,938

      expect(result.totalSubsidyMonthly).toBe(34964);
      expect(result.outOfPocketMonthly).toBe(6938);
      expect(result.hasTransportation).toBe(true);
      expect(result.assistiveDeviceQuota).toBe(40000);
    });
  });

  describe('calculateCareBudget - 收入身份測試', () => {
    test('中低收入戶自負額比例正確', () => {
      const result = calculateCareBudget(4, 'mid-low', 'home-care');

      // 第一包：$18,580，自付 5% = $929，補助 = $17,651
      // 第二包（預設第一區，中低收自付 10%）：$1,680，自付 $168，補助 = $1,512
      // 第四包：$32,340/12 = $2,695，自付 floor($134.75) = $134，補助 = $2,561
      // 總補助：$17,651 + $1,512 + $2,561 = $21,724
      // 總自付：$929 + $168 + $134 = $1,231

      expect(result.totalSubsidyMonthly).toBe(21724);
      expect(result.outOfPocketMonthly).toBe(1231);
      expect(result.hasTransportation).toBe(true);
    });

    test('低收入戶自負額為 0', () => {
      const result = calculateCareBudget(8, 'low', 'home-care');

      // 所有自付額都應該是 0
      // 第一包：$36,180，自負 0% = $0，補助 = $36,180
      // 第二包：$1,680，自負 0% = $0，補助 = $1,680
      // 第四包：$48,510/12 = $4,042.5，自付 0% = $0，補助 = $4,042.5
      // 總補助：floor($36,180 + $1,680 + $4,042.5) = $41,902
      // 總自付：$0

      expect(result.totalSubsidyMonthly).toBe(41902);
      expect(result.outOfPocketMonthly).toBe(0);
      expect(result.hasTransportation).toBe(true);
    });
  });

  describe('calculateCareBudget - 外籍看護工特殊邏輯', () => {
    test('外籍看護工補助額度打 3 折', () => {
      const result = calculateCareBudget(5, 'general', 'foreign-caregiver');

      // 第一包：$24,100 × 0.3 = $7,230，自付 floor($1,156.8) = $1,156，補助 = $6,074
      // 第二包（預設第一區）：$1,680，自付 30% = $504，補助 = $1,176
      // 第四包：$32,340/12 = $2,695，自付 floor($431.2) = $431，補助 = $2,264
      // 總補助：$6,074 + $1,176 + $2,264 = $9,514
      // 總自付：$1,156 + $504 + $431 = $2,091

      expect(result.totalSubsidyMonthly).toBe(9514);
      expect(result.outOfPocketMonthly).toBe(2091);
      expect(result.hasTransportation).toBe(true);
    });

    test('CMS 第 2 級外籍看護工', () => {
      const result = calculateCareBudget(2, 'general', 'foreign-caregiver');

      // 第一包：$10,020 × 0.3 = $3,006，自付 floor($480.96) = $480，補助 = $2,526
      // 第二包（預設第一區）：$1,680，自付 30% = $504，補助 = $1,176（111/2/1 起 CMS 2 級即可申請）
      // 第四包：$32,340/12 = $2,695，自付 floor($431.2) = $431，補助 = $2,264
      // 總補助：$2,526 + $1,176 + $2,264 = $5,966
      // 總自付：$480 + $504 + $431 = $1,415

      expect(result.totalSubsidyMonthly).toBe(5966);
      expect(result.outOfPocketMonthly).toBe(1415);
      expect(result.hasTransportation).toBe(true);
    });
  });

  describe('calculateCareBudget - 住宿式機構', () => {
    test('CMS 4+ 住宿式機構適用 18 萬/年補助（2026/9 新制）', () => {
      const result = calculateCareBudget(5, 'general', 'institution');

      // CMS 5 >= 4：每月補助 $15,000（2026/9 新制：年 $180,000，按月認列）
      expect(result.totalSubsidyMonthly).toBe(15000);
      // 自付 = 平均月費 $45,000 - 補助 $15,000 = $30,000
      expect(result.outOfPocketMonthly).toBe(30000);
      expect(result.hasTransportation).toBe(false);
      expect(result.assistiveDeviceQuota).toBe(0);
    });

    test('CMS 6 級一般戶住宿式機構有補助', () => {
      const result = calculateCareBudget(6, 'general', 'institution');

      // 2026/9 新制：月補助 $15,000（年 $180,000，按月認列）
      expect(result.totalSubsidyMonthly).toBe(15000);
      expect(result.outOfPocketMonthly).toBe(30000);
    });

    test('CMS 1-3 級住宿式機構無補助（新申請者）', () => {
      for (let level = 1; level <= 3; level++) {
        const result = calculateCareBudget(level as CMSLevel, 'general', 'institution');
        expect(result.totalSubsidyMonthly).toBe(0);
        expect(result.outOfPocketMonthly).toBe(45000);
      }
    });

    test('住宿式機構不受收入身份影響（已取消排富）', () => {
      const resultGeneral = calculateCareBudget(5, 'general', 'institution');
      const resultMidLow = calculateCareBudget(5, 'mid-low', 'institution');
      const resultLow = calculateCareBudget(5, 'low', 'institution');

      expect(resultGeneral).toEqual(resultMidLow);
      expect(resultMidLow).toEqual(resultLow);
    });

    // 2026-10-19 週稽核新增：兩類特殊資格（P1 修復）
    test('既有住民（2023/1/1 前入住）：CMS 3 也可領每月 $5,000', () => {
      const result = calculateCareBudget(3, 'general', 'institution', { isExistingResident: true });
      expect(result.totalSubsidyMonthly).toBe(5000);
      expect(result.outOfPocketMonthly).toBe(40000);
    });

    test('既有住民：CMS 4+ 仍領全額 $15,000（不降為 5,000）', () => {
      const result = calculateCareBudget(5, 'general', 'institution', { isExistingResident: true });
      expect(result.totalSubsidyMonthly).toBe(15000);
      expect(result.outOfPocketMonthly).toBe(30000);
    });

    test('中度以上身心障礙證明可替代 CMS 資格：CMS 3 領 $15,000', () => {
      const result = calculateCareBudget(3, 'general', 'institution', { hasModerateDisabilityCert: true });
      expect(result.totalSubsidyMonthly).toBe(15000);
      expect(result.outOfPocketMonthly).toBe(30000);
    });

    test('特殊資格不影響其他照顧方式（只對 institution 生效）', () => {
      const withFlag = calculateCareBudget(5, 'general', 'home-care', { isExistingResident: true, hasModerateDisabilityCert: true });
      const withoutFlag = calculateCareBudget(5, 'general', 'home-care');
      expect(withFlag).toEqual(withoutFlag);
    });
  });

  describe('calculateCareBudget - 交通接送資格', () => {
    test('CMS 1 級無交通接送，2-8 級有交通接送（111/2/1 起放寬）', () => {
      const result1 = calculateCareBudget(1, 'general', 'home-care');
      const result2 = calculateCareBudget(2, 'general', 'home-care');
      const result3 = calculateCareBudget(3, 'general', 'home-care');

      expect(result1.hasTransportation).toBe(false);
      expect(result2.hasTransportation).toBe(true);
      expect(result3.hasTransportation).toBe(true);
    });

    test('CMS 4-8 級有交通接送', () => {
      for (let level = 4; level <= 8; level++) {
        const result = calculateCareBudget(level as CMSLevel, 'general', 'home-care');
        expect(result.hasTransportation).toBe(true);
      }
    });
  });

  describe('calculateCareBudget - 輔具額度', () => {
    test('CMS 1 級無輔具額度', () => {
      const result = calculateCareBudget(1, 'general', 'home-care');
      expect(result.assistiveDeviceQuota).toBe(0);
    });

    test('CMS 2-8 級有輔具額度 40000', () => {
      for (let level = 2; level <= 8; level++) {
        const result = calculateCareBudget(level as CMSLevel, 'general', 'home-care');
        expect(result.assistiveDeviceQuota).toBe(40000);
      }
    });

    test('2026-07-01 第二組智慧輔具額度為 60000', () => {
      const result = calculateCareBudget(5, 'general', 'home-care', {
        assistiveDeviceGroup: 'group2',
      });
      expect(result.assistiveDeviceQuota).toBe(60000);
      expect(result.policyVersion).toBe('2026-12-09');
    });
  });

  describe('calculateCareBudget - 交通接送分區', () => {
    test('第四區月額度為 2400，且補助與自付同步調整', () => {
      const region1 = calculateCareBudget(5, 'general', 'home-care', { transportRegion: 'region1' });
      const region4 = calculateCareBudget(5, 'general', 'home-care', { transportRegion: 'region4' });
      // 第四區：$2,400，自負 21% = $504，補助 = $1,896；第一區：$1,680，自負 30% = $504，補助 = $1,176
      // 兩區自付都是 $504（巧合），所以自付差 = 0，補助差 = $1,896 - $1,176 = $720
      expect(region4.transportQuotaMonthly).toBe(2400);
      expect(region4.totalSubsidyMonthly - region1.totalSubsidyMonthly).toBe(720);
      expect(region4.outOfPocketMonthly - region1.outOfPocketMonthly).toBe(0);
    });
  });

  describe('calculateCareBudget - 喘息服務', () => {
    test('CMS 1 級無喘息服務', () => {
      const result = calculateCareBudget(1, 'general', 'home-care');
      // 總補助和自付都應該是 0（因為第一包也是 0）
      expect(result.totalSubsidyMonthly).toBe(0);
      expect(result.outOfPocketMonthly).toBe(0);
    });

    test('CMS 2-6 級喘息服務年額 32340', () => {
      for (let level = 2; level <= 6; level++) {
        const result = calculateCareBudget(level as CMSLevel, 'low', 'home-care');
        // 低收入戶自付 0%，所以補助應該包含完整的喘息服務月額
        const expectedRespiteMonthly = Math.round(32340 / 12);
        // 驗證總補助中包含喘息服務
        expect(result.totalSubsidyMonthly).toBeGreaterThan(expectedRespiteMonthly);
      }
    });

    test('CMS 7-8 級喘息服務年額 48510', () => {
      for (let level = 7; level <= 8; level++) {
        const result = calculateCareBudget(level as CMSLevel, 'low', 'home-care');
        const expectedRespiteMonthly = Math.round(48510 / 12);
        expect(result.totalSubsidyMonthly).toBeGreaterThan(expectedRespiteMonthly);
      }
    });
  });

  describe('驗證函數測試', () => {
    test('isValidCMSLevel 正確驗證', () => {
      expect(isValidCMSLevel(1)).toBe(true);
      expect(isValidCMSLevel(8)).toBe(true);
      expect(isValidCMSLevel(0)).toBe(false);
      expect(isValidCMSLevel(9)).toBe(false);
      expect(isValidCMSLevel(5.5)).toBe(false);
      expect(isValidCMSLevel(-1)).toBe(false);
    });

    test('isValidIncomeStatus 正確驗證', () => {
      expect(isValidIncomeStatus('general')).toBe(true);
      expect(isValidIncomeStatus('mid-low')).toBe(true);
      expect(isValidIncomeStatus('low')).toBe(true);
      expect(isValidIncomeStatus('invalid')).toBe(false);
      expect(isValidIncomeStatus('midLow')).toBe(false);
    });

    test('isValidCareType 正確驗證', () => {
      expect(isValidCareType('home-care')).toBe(true);
      expect(isValidCareType('day-care')).toBe(true);
      expect(isValidCareType('foreign-caregiver')).toBe(true);
      expect(isValidCareType('institution')).toBe(true);
      expect(isValidCareType('invalid')).toBe(false);
    });
  });

  describe('輔助函數測試', () => {
    test('getCMSLevelName 返回正確名稱', () => {
      expect(getCMSLevelName(1)).toBe('未失能');
      expect(getCMSLevelName(3)).toBe('中度失能');
      expect(getCMSLevelName(5)).toBe('重度失能');
      expect(getCMSLevelName(7)).toBe('極重度失能');
    });

    test('getIncomeStatusName 返回正確名稱', () => {
      expect(getIncomeStatusName('general')).toBe('第三類（一般戶）');
      expect(getIncomeStatusName('mid-low')).toBe('第二類（中低老人津貼／身障生活補助）');
      expect(getIncomeStatusName('low')).toBe('第一類（列冊低收、中低收）');
    });

    test('getCareTypeName 返回正確名稱', () => {
      expect(getCareTypeName('home-care')).toBe('居家照顧');
      expect(getCareTypeName('day-care')).toBe('日間照顧');
      expect(getCareTypeName('foreign-caregiver')).toBe('請外籍看護');
      expect(getCareTypeName('institution')).toBe('住宿式機構');
    });
  });

  describe('數學精確性測試', () => {
    test('所有計算結果都應該是整數', () => {
      const testCases: Array<[CMSLevel, IncomeStatus, CareType]> = [
        [2, 'general', 'home-care'],
        [5, 'mid-low', 'day-care'],
        [8, 'low', 'foreign-caregiver'],
        [4, 'general', 'institution'],
      ];

      testCases.forEach(([cms, income, care]) => {
        const result = calculateCareBudget(cms, income, care);
        expect(Number.isInteger(result.totalSubsidyMonthly)).toBe(true);
        expect(Number.isInteger(result.outOfPocketMonthly)).toBe(true);
        expect(Number.isInteger(result.assistiveDeviceQuota)).toBe(true);
      });
    });

    test('補助 + 自付應該等於總額度（非機構）', () => {
      const result = calculateCareBudget(5, 'general', 'home-care');
      const total = result.totalSubsidyMonthly + result.outOfPocketMonthly;
      
      // 第一包：$24,100
      // 第二包：$1,680
      // 第四包：$32,340/12 = $2,695
      // 總額：$24,100 + $1,680 + $2,695 = $28,475
      expect(total).toBe(28475);
    });
  });

  describe('極端案例測試', () => {
    test('CMS 第 1 級所有照顧方式', () => {
      const homeResult = calculateCareBudget(1, 'general', 'home-care');
      const dayResult = calculateCareBudget(1, 'general', 'day-care');
      const foreignResult = calculateCareBudget(1, 'general', 'foreign-caregiver');

      // CMS 1 級無任何補助（除了機構）
      expect(homeResult.totalSubsidyMonthly).toBe(0);
      expect(dayResult.totalSubsidyMonthly).toBe(0);
      expect(foreignResult.totalSubsidyMonthly).toBe(0);
    });

    test('CMS 等級影響機構補助資格', () => {
      // CMS 1-3：無補助，自付全額
      for (let level = 1; level <= 3; level++) {
        const result = calculateCareBudget(level as CMSLevel, 'general', 'institution');
        expect(result.totalSubsidyMonthly).toBe(0);
        expect(result.outOfPocketMonthly).toBe(45000);
      }
      // CMS 4-8：每月補助 $15,000（2026/9 新制：年 $180,000，按月認列）
      for (let level = 4; level <= 8; level++) {
        const result = calculateCareBudget(level as CMSLevel, 'general', 'institution');
        expect(result.totalSubsidyMonthly).toBe(15000);
        expect(result.outOfPocketMonthly).toBe(30000);
      }
    });
  });

  describe('四包錢逐包明細（首頁橫條圖用）', () => {
    test('CMS 第 4 級，一般戶，居家照顧：明細加總＝總額', () => {
      const result = calculateCareBudget(4, 'general', 'home-care');
      const b = result.breakdown;

      // 照顧：額度 $18,580，政府 $15,608，自己出 $2,972（附表五備註無條件捨去）
      expect(b.care).toEqual({ quota: 18580, subsidy: 15608, copay: 2972 });
      // 交通第一區：額度 $1,680，政府 $1,176，自己出 $504
      expect(b.transport).toEqual({ quota: 1680, subsidy: 1176, copay: 504 });
      // 喘息：年額 $32,340，月攤 $2,695，政府 $2,264，自己出 $431
      expect(b.respiteYearlyQuota).toBe(32340);
      expect(b.respiteMonthly).toEqual({ quota: 2695, subsidy: 2264, copay: 431 });
      // 輔具第一組：3 年 $40,000，一般戶自己出 30%＝$12,000，政府 $28,000
      expect(b.assistive).toEqual({ quota: 40000, subsidy: 28000, copay: 12000 });

      // 明細加總必須等於首頁總額：補助 $19,048、自付 $3,907
      expect(result.totalSubsidyMonthly).toBe(19048);
      expect(result.outOfPocketMonthly).toBe(3907);
      expect(b.care.subsidy + b.transport.subsidy + b.respiteMonthly.subsidy)
        .toBe(result.totalSubsidyMonthly);
      expect(b.care.copay + b.transport.copay + b.respiteMonthly.copay)
        .toBe(result.outOfPocketMonthly);
    });

    test('住機構不走四包錢，明細全為 0', () => {
      const result = calculateCareBudget(4, 'general', 'institution');
      expect(result.breakdown.care.quota).toBe(0);
      expect(result.breakdown.transport.quota).toBe(0);
      expect(result.breakdown.respiteYearlyQuota).toBe(0);
      expect(result.breakdown.assistive.quota).toBe(0);
    });
  });
});
