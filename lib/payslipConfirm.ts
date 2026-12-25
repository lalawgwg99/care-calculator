// 薪資單雙方確認連結：資料只編碼在 URL hash 裡，免帳號、不上傳。
// payload: { v, month, net, lang, name?, done? } + 簡單 checksum 防竄改（竄改回 null）。

export interface PayslipConfirmPayload {
  month: string; // YYYY-MM
  net: number;
  lang: string;
  name?: string;
  done?: boolean;
}

function checksum(text: string): string {
  let h = 5381;
  for (let i = 0; i < text.length; i++) h = ((h << 5) + h + text.charCodeAt(i)) >>> 0;
  return h.toString(36);
}

function toBase64Url(text: string): string {
  const bin = unescape(encodeURIComponent(text));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(code: string): string | null {
  try {
    const b64 = code.replace(/-/g, "+").replace(/_/g, "/");
    const bin = atob(b64 + "=".repeat((4 - (b64.length % 4)) % 4));
    return decodeURIComponent(escape(bin));
  } catch {
    return null;
  }
}

export function encodePayslipConfirm(payload: PayslipConfirmPayload): string {
  const body = JSON.stringify({ v: 1, ...payload });
  return `${toBase64Url(body)}.${checksum(body)}`;
}

export function decodePayslipConfirm(code: string): PayslipConfirmPayload | null {
  const dot = code.lastIndexOf(".");
  if (dot <= 0) return null;
  const body = fromBase64Url(code.slice(0, dot));
  if (!body || checksum(body) !== code.slice(dot + 1)) return null;
  try {
    const data = JSON.parse(body);
    if (data.v !== 1) return null;
    if (!/^\d{4}-\d{2}$/.test(data.month)) return null;
    if (!Number.isFinite(data.net) || data.net < 0) return null;
    if (typeof data.lang !== "string") return null;
    return {
      month: data.month,
      net: data.net,
      lang: data.lang,
      name: typeof data.name === "string" ? data.name : undefined,
      done: data.done === true,
    };
  } catch {
    return null;
  }
}

// 每月發薪提醒 .ics（RRULE 月循環）
export function buildPaydayIcs(day: number, now = new Date()): string {
  const d = Math.min(28, Math.max(1, Math.floor(day) || 5));
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(d).padStart(2, "0");
  const stamp = now.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//CarePilot//Payslip Reminder//ZH",
    "BEGIN:VEVENT",
    `UID:carepilot-payday-${d}@carepilot1966.com`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${y}${m}${dd}`,
    `RRULE:FREQ=MONTHLY;BYMONTHDAY=${d}`,
    "SUMMARY:發薪日：產雙語薪資單給看護簽收",
    "DESCRIPTION:用 CarePilot 薪資單產生器算實領、下載雙語 PDF，兩邊簽名保存五年。https://carepilot1966.com/tools/caregiver-payslip",
    "BEGIN:VALARM",
    "TRIGGER:-PT9H",
    "ACTION:DISPLAY",
    "DESCRIPTION:今天發薪，先產雙語薪資單",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}
