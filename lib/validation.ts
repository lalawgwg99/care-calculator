/**
 * 輸入驗證模組
 * 使用 Zod 進行嚴格的類型驗證
 */

import { z } from 'zod';

// 注意：此 schema 目前無任何檔案引用（2026-10-19 稽核確認零引用，保留備用）
// 枚舉值須與 lib/careLogic.ts 的 IncomeStatus 一致（'mid-low' 而非 'midLow'）
export const CareBudgetInputSchema = z.object({
  cmsLevel: z
    .number()
    .int('CMS 等級請選 1–8 級')
    .min(1, 'CMS 等級請選 1–8 級')
    .max(8, 'CMS 等級請選 1–8 級'),
  incomeStatus: z.enum(['general', 'mid-low', 'low'], {
    message: '長照身分別請選第三類（一般戶）、第二類（中低老人津貼／身障生活補助）或第一類（列冊低收、中低收）',
  }),
  careType: z.enum(['home-care', 'day-care', 'foreign-caregiver', 'institution'], {
    message: '照顧方式請選居家照顧、日間照顧、外籍看護或住宿機構',
  }),
});

export type CareBudgetInput = z.infer<typeof CareBudgetInputSchema>;

/**
 * 驗證計算輸入
 */
export function validateCareBudgetInput(input: unknown) {
  return CareBudgetInputSchema.safeParse(input);
}

/**
 * 驗證並拋出錯誤
 */
export function validateCareBudgetInputOrThrow(input: unknown): CareBudgetInput {
  const result = CareBudgetInputSchema.safeParse(input);
  
  if (!result.success) {
    const errors = result.error.issues.map((err) => err.message).join(', ');
    throw new ValidationError(errors);
  }
  
  return result.data;
}

/**
 * 自定義驗證錯誤
 */
export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}
