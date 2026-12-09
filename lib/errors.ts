/**
 * 錯誤處理模組
 * 定義所有可能的錯誤類型與友善的錯誤訊息
 */

export class CareBudgetError extends Error {
  constructor(
    message: string,
    public code: string,
    public userMessage: string
  ) {
    super(message);
    this.name = 'CareBudgetError';
  }
}

export const ErrorMessages = {
  INVALID_CMS_LEVEL: {
    code: 'INVALID_CMS_LEVEL',
    message: 'CMS level must be between 1 and 8',
    userMessage: '先選失能等級（CMS 1–8 級）。不確定等級，先用站上的自我評估。',
  },
  INVALID_INCOME_STATUS: {
    code: 'INVALID_INCOME_STATUS',
    message: 'Invalid income status',
    userMessage: '先選長照身分別：第三類（一般戶）、第二類（中低老人津貼／身障生活補助）或第一類（列冊低收、中低收）。',
  },
  INVALID_CARE_TYPE: {
    code: 'INVALID_CARE_TYPE',
    message: 'Invalid care type',
    userMessage: '先選一種照顧方式：居家照顧、日間照顧、外籍看護或住宿機構。',
  },
  CALCULATION_FAILED: {
    code: 'CALCULATION_FAILED',
    message: 'Calculation failed',
    userMessage: '試算沒跑完。重新整理頁面再試一次；還是不行，先打 1966 問照管中心。',
  },
  SUBSIDY_RULE_NOT_FOUND: {
    code: 'SUBSIDY_RULE_NOT_FOUND',
    message: 'Subsidy rule not found for CMS level',
    userMessage: '這個等級查不到補助規則。回上一步，確認失能等級選對了沒。',
  },
  NETWORK_ERROR: {
    code: 'NETWORK_ERROR',
    message: 'Network request failed',
    userMessage: '網路連不上。檢查連線後再試一次。',
  },
  UNKNOWN_ERROR: {
    code: 'UNKNOWN_ERROR',
    message: 'An unknown error occurred',
    userMessage: '出了點問題。重新整理頁面再試一次。',
  },
} as const;

/**
 * 創建友善的錯誤訊息
 */
export function createUserFriendlyError(
  errorType: keyof typeof ErrorMessages,
  originalError?: Error
): CareBudgetError {
  const errorInfo = ErrorMessages[errorType];
  
  if (originalError) {
    console.error(`[${errorInfo.code}]`, originalError);
  }
  
  return new CareBudgetError(
    errorInfo.message,
    errorInfo.code,
    errorInfo.userMessage
  );
}

/**
 * 錯誤日誌記錄（未來可接入 Sentry 等服務）
 */
export function logError(error: Error, context?: Record<string, any>) {
  console.error('Error occurred:', {
    name: error.name,
    message: error.message,
    stack: error.stack,
    context,
    timestamp: new Date().toISOString(),
  });
  
  // 未來可以在這裡接入 Sentry
  // Sentry.captureException(error, { extra: context });
}

/**
 * 判斷是否為已知錯誤
 */
export function isKnownError(error: unknown): error is CareBudgetError {
  return error instanceof CareBudgetError;
}

/**
 * 取得錯誤的用戶訊息
 */
export function getUserErrorMessage(error: unknown): string {
  if (isKnownError(error)) {
    return error.userMessage;
  }

  // 原始錯誤訊息（常是英文）只進 log，不直接顯示給使用者
  if (error instanceof Error) {
    console.error('[unhandled]', error);
  }

  return ErrorMessages.UNKNOWN_ERROR.userMessage;
}
