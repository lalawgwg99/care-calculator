// 機構月費：縣市收費標準＋問價清單（不收機構個別價，避免不準確傷信任）
// 老人福利機構區間：衛福部社會及家庭署「115 年 6 月各直轄市、縣市老人福利機構
// 收費標準概況表」（各縣市政府核定最低–最高，只涵蓋老人福利機構）。
// 護理之家／住宿式長照機構上限：逐縣市查官方公告，查到的標來源，
// 查不到明寫未查到公告，不用彙整站數字冒充。

export const FEES_CHECKED_AT = "2026-12-27";
export const INSTITUTION_SUBSIDY_MONTHLY = 15000;

export interface CountyFeeRange {
  city: string;
  longTerm: [number, number] | null;
  nursing: [number, number] | null;
  dementia: [number, number] | null;
  residential: [number, number] | null;
}

export const COUNTY_FEE_RANGES: CountyFeeRange[] = [
  { city: "新北市", longTerm: [25000, 45000], nursing: [20000, 50000], dementia: [32000, 64000], residential: [10000, 34500] },
  { city: "臺北市", longTerm: [32000, 49500], nursing: [26000, 57500], dementia: [39000, 54000], residential: [6094, 37800] },
  { city: "桃園市", longTerm: [27000, 44000], nursing: [25000, 46000], dementia: null, residential: [22100, 31500] },
  { city: "臺中市", longTerm: [29000, 32500], nursing: [18000, 46000], dementia: null, residential: [22500, 25000] },
  { city: "臺南市", longTerm: null, nursing: [15000, 56500], dementia: null, residential: [17800, 44800] },
  { city: "高雄市", longTerm: [24000, 42000], nursing: [22000, 70000], dementia: [36000, 45000], residential: [3550, 23000] },
  { city: "宜蘭縣", longTerm: [25000, 38000], nursing: [20000, 36700], dementia: null, residential: [15000, 28000] },
  { city: "新竹縣", longTerm: [27500, 29600], nursing: [25000, 49000], dementia: [38000, 52000], residential: [60000, 68000] },
  { city: "苗栗縣", longTerm: [29120, 40000], nursing: [26000, 32000], dementia: null, residential: [26000, 32000] },
  { city: "彰化縣", longTerm: [23000, 40000], nursing: [18000, 40200], dementia: [32000, 32000], residential: [15000, 24000] },
  { city: "南投縣", longTerm: [27000, 32000], nursing: [24000, 45000], dementia: null, residential: [19000, 22900] },
  { city: "雲林縣", longTerm: [24000, 35000], nursing: [24000, 50000], dementia: null, residential: null },
  { city: "嘉義縣", longTerm: [33500, 46000], nursing: [21500, 42000], dementia: null, residential: null },
  { city: "屏東縣", longTerm: [21000, 21000], nursing: [16000, 42000], dementia: [22000, 38000], residential: [10000, 37500] },
  { city: "臺東縣", longTerm: [28000, 28000], nursing: [22000, 34800], dementia: null, residential: null },
  { city: "花蓮縣", longTerm: [25000, 40000], nursing: [25000, 41100], dementia: [32000, 32000], residential: [15000, 15000] },
  { city: "澎湖縣", longTerm: null, nursing: [25000, 38800], dementia: [32000, 32000], residential: [15000, 15000] },
  { city: "基隆市", longTerm: null, nursing: [22000, 39500], dementia: null, residential: [18000, 24000] },
  { city: "新竹市", longTerm: null, nursing: [25000, 33000], dementia: null, residential: null },
  { city: "嘉義市", longTerm: [35000, 45000], nursing: [25200, 45000], dementia: [45000, 48000], residential: [11500, 19900] },
  { city: "金門縣", longTerm: [27000, 29160], nursing: [25000, 25000], dementia: [34560, 34560], residential: [15000, 15000] },
  { city: "連江縣", longTerm: null, nursing: [21000, 21000], dementia: null, residential: [10000, 12000] },
];

export interface NursingCap {
  city: string;
  /** 官方公告上限說明；null = 未查到公告 */
  cap: string | null;
  sourceLabel: string;
  sourceUrl: string;
  checkedAt: string;
}

const C = (city: string, cap: string | null, sourceLabel: string, sourceUrl: string): NursingCap => ({
  city, cap, sourceLabel, sourceUrl, checkedAt: FEES_CHECKED_AT,
});

export const NURSING_CAPS: NursingCap[] = [
  C("臺北市", "雙人房上限 49,000／月；3–4 床 45,000；5 床以上 42,000；特殊照護床 60,000", "臺北市政府衛生局「臺北市一般護理之家收費基準」", "https://laws.gov.taipei"),
  C("桃園市", "單人房上限 60,000／月；雙人 45,000；3–4 人 41,000；5–6 人 37,000", "桃園市一般護理之家收費標準核定作業原則", "https://ws.tycg.gov.tw/001/Upload/11/relfile/8064/125/76eabeef-901c-4b54-ac94-8bc582944fcb.pdf"),
  C("新竹縣", "單人房上限 60,000／月；雙人 45,000；多人 42,000", "新竹縣護理機構收費標準（衛生局公告）", "https://ws.hcshb.gov.tw/Download.ashx?icon=.pdf&n=5paw56u557ij6K2355CG5qmf5qeL5pS26LK75qiZ5rqWMTA4MDgxMi5wZGY%3D&u=LzAwMS9VcGxvYWQvNDAyL3JlbGZpbGUvMC82MTcvNWFmMmQ2OTctNDI5Ny00ZmFhLWEwODEtMDk2MTRhZmM2Y2NiLnBkZg%3D%3D"),
  C("臺中市", "住宿式長照機構一般照顧費每月 20,000–50,000（全台最早以縣市訂標準）", "臺中市住宿式長照機構收費標準表（110 年公告，國衛院彙整）", "https://ageing.nhri.edu.tw/%e4%bd%8f%e5%ae%bf%e5%bc%8f%e9%95%b7%e7%85%a7%e6%a9%9f%e6%a7%8b%e6%94%b6%e8%b2%bb%e8%aa%bf%e6%9f%a5%e5%88%86%e6%9e%90/"),
  C("南投縣", "一般照護費月托上限 53,000／月（含住房、膳食、照護；伙食每月不得低於 6,000）", "南投縣護理機構收費標準（縣府衛生局）", "https://www.ntshb.gov.tw/df_ufiles/082/%E8%AD%B7%E7%90%86%E6%A9%9F%E6%A7%8B%E6%94%B6%E8%B2%BB%E6%A8%99%E6%BA%96.pdf"),
  C("臺南市", "一般房 5–6 人上限 37,500／月；3–4 人 42,800；雙人 48,000；單人 55,000（護理之家暨住宿式長照機構）", "臺南市一般護理之家暨住宿式長照機構收費標準表（115 年修訂）", "https://ltc.tainan.gov.tw/upload/Case120260714101422.pdf"),
  C("高雄市", "多人房上限 46,000／月；單人房 50,000", "高雄市一般護理之家收費標準（衛生局）", "https://cissearch.kcc.gov.tw/Upload/Attachment/PublicHearing/3887/37d277d4-31fd-4d45-8758-15766677c263.pdf"),
  C("屏東縣", "單人房上限 50,000／月；雙人 42,000；多人 35,000（護理之家及住宿式長照機構）", "屏東縣政府一般護理之家及住宿式長照機構收費基準表", "https://www.businessinsider.tw/article/11374"),
  C("新北市", null, "未查到一般護理之家收費基準公告（查到精神護理之家基準，不適用）", "https://www.health.ntpc.gov.tw"),
];

export const UNCHECKED_CITIES = [
  "基隆市", "新竹市", "苗栗縣", "彰化縣", "雲林縣", "嘉義市", "嘉義縣",
  "宜蘭縣", "花蓮縣", "臺東縣", "澎湖縣", "金門縣", "連江縣",
];

/** 月費組成與常見另計（依各縣市標準表項目彙整，金額為上限區間） */
export const FEE_COMPONENTS = [
  { item: "照顧費（含住房、一般護理、生活照顧）", note: "月費主體，房型人數越少越貴；單人房常比多人房貴 8,000–20,000" },
  { item: "膳食費", note: "多含在月費內（常見每月 4,500–9,000）；管灌特殊配方另計" },
  { item: "管路照護", note: "鼻胃管、導尿管每管上限約 1,500–2,000／月；氣切管約 3,000／月" },
  { item: "耗材（尿布、看護墊、衛材）", note: "通常另計，材料費上限多為進價 110–115%；可自備先問" },
  { item: "保證金", note: "常見 1–2 個月月費，退住無息退還，先問扣抵規則" },
  { item: "就醫交通與陪診", note: "救護車、陪診費多另計，住院期間床位保留費也要問" },
];

export const ASK_CHECKLIST = [
  "月費含什麼？照顧費、膳食、洗衣、診察費各含不含",
  "房型幾人一間？單人房、雙人房價差多少",
  "尿布、看護墊、衛生紙包月多少？可以自備嗎",
  "鼻胃管、導尿管、氣切管每管每月多少",
  "保證金幾個月？退住怎麼扣、多久退",
  "住院期間床位保留費一天多少？保留多久",
  "就醫交通、陪診怎麼收？合作醫院是哪家",
  "失能變重、加管路時月費怎麼調？調費要提前多久通知",
  "合約可不可以先帶回家看？解約與退費怎麼算",
  "會協助申請住宿機構補助 15,000 嗎？申請文件誰送",
];

export function median(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1 ? sorted[mid] : Math.round((sorted[mid - 1] + sorted[mid]) / 2);
}

/** 全台養護型核定區間中點的中位數（抓預算用，非市場平均價） */
export function nursingRangeMedian(): number {
  const mids = COUNTY_FEE_RANGES.filter((r) => r.nursing).map(
    (r) => (r.nursing![0] + r.nursing![1]) / 2
  );
  return Math.round(median(mids) / 100) * 100;
}
