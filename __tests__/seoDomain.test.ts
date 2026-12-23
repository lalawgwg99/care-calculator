import sitemap from "@/app/sitemap";
import robots from "@/app/robots";
import { SITE_URL, absoluteUrl, pageAlternates } from "@/lib/site";

describe("SEO 正式網域", () => {
  test("所有網址都以 carepilot1966.com 為唯一來源", () => {
    expect(SITE_URL).toBe("https://carepilot1966.com");
    expect(absoluteUrl("/tools")).toBe("https://carepilot1966.com/tools");
    expect(pageAlternates("/tools")).toEqual({
      canonical: "https://carepilot1966.com/tools",
      languages: { "zh-TW": "https://carepilot1966.com/tools" },
    });
  });

  test("sitemap 的 56 個網址全部使用正式網域且不重複", () => {
    const entries = sitemap();
    const urls = entries.map((entry) => entry.url);

    // 計數組成：6 主頁＋3 工具子頁（照顧報告書＋外籍看護薪資單＋家人分攤）
    // ＋1 日記＋8 CMS 等級頁＋22 縣市頁＋10 篇 blog（2026-12-18 新增雇主長尾 3 篇）
    expect(urls).toHaveLength(56);
    expect(new Set(urls).size).toBe(urls.length);
    urls.forEach((url) => {
      expect(url === SITE_URL || url.startsWith(`${SITE_URL}/`)).toBe(true);
      expect(url).not.toContain("care-calculator.vercel.app");
      expect(url).not.toContain("care-calculator.pages.dev");
    });
  });

  test("robots 只宣告正式網域與 sitemap", () => {
    const config = robots();

    expect(config.host).toBe(SITE_URL);
    expect(config.sitemap).toBe(`${SITE_URL}/sitemap.xml`);
  });
});
