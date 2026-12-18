/**
 * JSON-LD 結構化標記共用產生器（GEO：讓搜尋與 AI 能正確引用本站）。
 *
 * 原則：標記內容必須與頁面可見內容逐字一致；
 * 不加站上不存在的評論、評分或價格。
 */

export interface FaqItem {
  q: string;
  a: string;
}

/** FAQPage：faqs 必須就是頁面上看得到的那組問答。 */
export function faqPageSchema(faqs: FaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };
}

/** WebApplication：本站工具皆免費，offers 固定 0 TWD。 */
export function webApplicationSchema(opts: {
  name: string;
  description: string;
  url: string;
  applicationCategory?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: opts.name,
    description: opts.description,
    url: opts.url,
    applicationCategory: opts.applicationCategory ?? "FinanceApplication",
    operatingSystem: "Any",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "TWD",
    },
    inLanguage: "zh-TW",
    isAccessibleForFree: true,
  };
}

/** ItemList：清單頁（工具總覽、知識庫）列出頁面上看得到的項目。 */
export function itemListSchema(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      url: item.url,
    })),
  };
}
