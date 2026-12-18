import { faqPageSchema, webApplicationSchema, itemListSchema } from "@/lib/structuredData";

describe("structuredData JSON-LD 產生器", () => {
  it("FAQPage 與輸入問答逐字一致", () => {
    const faqs = [{ q: "問題一？", a: "答案一。" }];
    const schema = faqPageSchema(faqs);
    expect(schema["@type"]).toBe("FAQPage");
    expect(schema.mainEntity[0].name).toBe("問題一？");
    expect(schema.mainEntity[0].acceptedAnswer.text).toBe("答案一。");
    expect(() => JSON.parse(JSON.stringify(schema))).not.toThrow();
  });

  it("WebApplication 免費 0 TWD、zh-TW", () => {
    const schema = webApplicationSchema({
      name: "外籍看護薪資單產生器",
      description: "雙語薪資明細",
      url: "https://carepilot1966.com/tools/caregiver-payslip",
    });
    expect(schema.offers.price).toBe("0");
    expect(schema.offers.priceCurrency).toBe("TWD");
    expect(schema.inLanguage).toBe("zh-TW");
    expect(schema.isAccessibleForFree).toBe(true);
  });

  it("ItemList 位置連續", () => {
    const schema = itemListSchema([
      { name: "甲", url: "https://carepilot1966.com/a" },
      { name: "乙", url: "https://carepilot1966.com/b" },
    ]);
    expect(schema.itemListElement.map((i) => i.position)).toEqual([1, 2]);
  });
});
