import Icon from "@/components/Icon";
import type { CMSUniqueContent } from "@/constants/cmsUniqueContent";

/**
 * CMS 模板頁差異化區塊：為被 Google 標為重複的頁面渲染「該頁獨有」內容。
 * 包含常見問題（＋FAQ JSON-LD）、實際費用案例、申請情境差異三段。
 */
export default function CMSUniqueSection({ content, faqSchema = true }: { content: CMSUniqueContent; faqSchema?: boolean }) {
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: content.faq.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  return (
    <>
      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
      )}

      {/* 常見問題 */}
      <div className="bg-white rounded-[14px] shadow-apple-warm border border-apple-gray-200/60 overflow-hidden mb-6">
        <div className="bg-gradient-to-r from-amber-50 to-orange-50 px-5 sm:px-8 py-5 sm:py-6 border-b border-orange-100/50">
          <h2 className="text-[22px] font-bold text-apple-gray-900">常見問題</h2>
        </div>
        <div className="p-5 sm:p-8 space-y-5">
          {content.faq.map((item, i) => (
            <div key={i} className={i < content.faq.length - 1 ? "pb-5 border-b border-gray-100" : ""}>
              <h3 className="text-[16px] font-bold text-apple-gray-900 mb-2 flex gap-2">
                <span className="text-apple-orange shrink-0">Q{i + 1}</span>
                <span>{item.q}</span>
              </h3>
              <p className="text-[14px] text-apple-gray-600 leading-relaxed pl-8">{item.a}</p>
            </div>
          ))}
        </div>
      </div>

      {/* 實際費用案例 */}
      <div className="bg-white rounded-[14px] shadow-apple-warm border border-apple-gray-200/60 overflow-hidden mb-6">
        <div className="bg-gradient-to-r from-green-50 to-emerald-50 px-5 sm:px-8 py-5 sm:py-6 border-b border-green-100/50">
          <h2 className="text-[22px] font-bold text-apple-gray-900">實際費用案例</h2>
          <p className="text-[15px] text-green-800/60 mt-1">{content.caseStudy.title}</p>
        </div>
        <div className="p-5 sm:p-8">
          <ul className="space-y-2.5">
            {content.caseStudy.lines.map((line, i) => (
              <li key={i} className="flex gap-3 text-[14px] text-apple-gray-600 leading-relaxed">
                <Icon name="check" size={16} />
                <span>{line}</span>
              </li>
            ))}
          </ul>
          {content.caseStudy.note && (
            <p className="text-[12px] text-apple-gray-400 mt-4">{content.caseStudy.note}</p>
          )}
        </div>
      </div>

      {/* 申請情境差異 */}
      <div className="mb-6">
        <h2 className="text-[22px] font-bold text-apple-gray-900 mb-2 text-center">
          申請情境
        </h2>
        <p className="text-[14px] text-apple-gray-500 text-center mb-4">
          這一級跟其他級別不一樣的地方，先看這三點。
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4">
          {content.contextPoints.map((point, i) => (
            <div
              key={i}
              className="bg-white rounded-[14px] p-5 sm:p-6 border border-apple-gray-200/50"
            >
              <h3 className="text-[16px] font-bold text-apple-gray-900 mb-2">
                {point.title}
              </h3>
              <p className="text-[13px] text-apple-gray-600 leading-relaxed">{point.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
