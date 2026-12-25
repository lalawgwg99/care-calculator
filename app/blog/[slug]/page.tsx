import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Icon from "@/components/Icon";
import BlogCalculatorCta from "@/components/BlogCalculatorCta";
import { BLOG_POSTS, MOVED_BLOG_TO_TAICALC, getBlogPost, type BlogPost, type ContentBlock } from "@/constants/blogPosts";
import { absoluteUrl, pageAlternates } from "@/lib/site";
import { POLICY_SOURCES, POLICY_VERSION } from "@/lib/policyData";

// ─── Static generation ────────────────────────────────────────────────────────

export function generateStaticParams() {
  return BLOG_POSTS.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata(
  { params }: { params: { slug: string } }
): Promise<Metadata> {
  const post = getBlogPost(params.slug);
  if (!post) return {};
  const pathname = `/blog/${post.slug}`;
  return {
    title: post.title,
    description: post.description,
    keywords: post.keywords,
    authors: [{ name: "CarePilot 長照領航員" }],
    alternates: pageAlternates(pathname),
    openGraph: {
      images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "CarePilot 長照領航員" }],
      title: post.title,
      description: post.description,
      type: "article",
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
      locale: "zh_TW",
      tags: post.tags,
      url: absoluteUrl(pathname),
    },
    twitter: { card: "summary_large_image", title: post.title, description: post.description },
  };
}

// ─── Content renderer ─────────────────────────────────────────────────────────

function renderBlock(block: ContentBlock, i: number) {
  switch (block.type) {
    case "h2":
      return (
        <h2 key={i} className="text-[20px] sm:text-[22px] font-bold text-apple-gray-900 mt-8 mb-2 tracking-tight">
          {block.text}
        </h2>
      );
    case "h3":
      return (
        <h3 key={i} className="text-[17px] font-bold text-apple-gray-800 mt-6 mb-2">
          {block.text}
        </h3>
      );
    case "p":
      return (
        <p key={i} className="text-[15px] sm:text-[16px] text-apple-gray-700 leading-[1.8] mb-4">
          {block.text}
        </p>
      );
    case "ul":
      return (
        <ul key={i} className="mb-4 space-y-2 pl-1">
          {block.items.map((item, j) => (
            <li key={j} className="flex items-start gap-2 text-[15px] text-apple-gray-700 leading-relaxed">
              <span className="text-apple-orange mt-1 flex-shrink-0">•</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      );
    case "ol":
      return (
        <ol key={i} className="mb-4 space-y-2 pl-1">
          {block.items.map((item, j) => (
            <li key={j} className="flex items-start gap-3 text-[15px] text-apple-gray-700 leading-relaxed">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-apple-orange/10 text-apple-orange text-[12px] font-bold flex items-center justify-center mt-0.5">
                {j + 1}
              </span>
              <span>{item}</span>
            </li>
          ))}
        </ol>
      );
    case "table":
      return (
        <div key={i} className="overflow-x-auto mb-5 -mx-4 sm:mx-0">
          <table className="w-full min-w-[520px] border-collapse text-[14px]">
            <thead>
              <tr className="bg-amber-50 border-b-2 border-orange-200/60">
                {block.headers.map((h, j) => (
                  <th key={j} className="text-left px-4 py-3 font-semibold text-apple-gray-700 whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, j) => (
                <tr key={j} className={j % 2 === 0 ? "bg-white" : "bg-apple-gray-50/50"}>
                  {row.map((cell, k) => (
                    <td key={k} className={`px-4 py-3 border-b border-apple-gray-200/40 text-apple-gray-700 leading-snug ${k === 0 ? "font-medium" : ""}`}>
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "tip":
      return (
        <div key={i} className="my-5 bg-green-50 border-l-4 border-apple-green rounded-r-[16px] p-5">
          <p className="text-[14px] text-green-800 leading-relaxed">
            <span className="font-bold inline-flex items-center gap-1.5"><Icon name="bulb" size={16} />小技巧：</span>{block.text}
          </p>
        </div>
      );
    case "warning":
      return (
        <div key={i} className="my-5 bg-amber-50 border-l-4 border-apple-orange rounded-r-[16px] p-5">
          <p className="text-[14px] text-amber-800 leading-relaxed">
            <span className="font-bold inline-flex items-center gap-1.5"><Icon name="alert" size={16} />注意：</span>{block.text}
          </p>
        </div>
      );
    case "info":
      return (
        <div key={i} className="my-5 bg-blue-50 border-l-4 border-apple-blue rounded-r-[16px] p-5">
          <p className="text-[14px] text-blue-800 leading-relaxed">
            <span className="font-bold inline-flex items-center gap-1.5"><Icon name="pin" size={16} />補充：</span>{block.text}
          </p>
        </div>
      );
    case "link":
      return (
        <p key={i} className="mb-4">
          <Link href={block.href} className="text-[15px] sm:text-[16px] font-semibold text-teal-700 underline underline-offset-4 leading-[1.8]">
            {block.text} →
          </Link>
        </p>
      );
  }
}

// ─── Page ─────────────────────────────────────────────────────────────────────

// ─── Relevance-scored related articles ──────────────────────────────────────
// Same category +3, each shared tag +2; ties broken by most recently updated.
function getRelatedPosts(current: BlogPost, count = 3): BlogPost[] {
  return BLOG_POSTS.filter((p) => p.slug !== current.slug)
    .map((p) => {
      let score = 0;
      if (p.category === current.category) score += 3;
      const sharedTags = p.tags.filter((t) => current.tags.includes(t)).length;
      score += sharedTags * 2;
      return { post: p, score };
    })
    .sort((a, b) => b.score - a.score || b.post.updatedAt.localeCompare(a.post.updatedAt))
    .slice(0, count)
    .map(({ post }) => post);
}

export default function BlogPostPage({ params }: { params: { slug: string } }) {
  const post = getBlogPost(params.slug);
  if (!post) notFound();

  // JSON-LD schemas
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.description,
    author: { "@type": "Organization", name: "CarePilot 長照領航員" },
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    inLanguage: "zh-TW",
    keywords: post.keywords.join(", "),
    url: absoluteUrl(`/blog/${post.slug}`),
    mainEntityOfPage: absoluteUrl(`/blog/${post.slug}`),
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "首頁", item: absoluteUrl("/") },
      { "@type": "ListItem", position: 2, name: "知識庫", item: absoluteUrl("/blog") },
      { "@type": "ListItem", position: 3, name: post.title, item: absoluteUrl(`/blog/${post.slug}`) },
    ],
  };

  const faqSchema = post.faq.length > 0 ? {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: post.faq.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  } : null;

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      {faqSchema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />}

      <main className="min-h-screen bg-apple-gray-50 pb-16">
        {/* Breadcrumb */}
        <div className="max-w-3xl mx-auto px-4 pt-5 pb-1">
          <nav className="flex items-center gap-2 text-[13px] text-apple-gray-400">
            <Link href="/" className="hover:text-apple-gray-700 transition-colors">首頁</Link>
            <span>/</span>
            <Link href="/blog" className="hover:text-apple-gray-700 transition-colors">知識庫</Link>
            <span>/</span>
            <span className="text-apple-gray-600 line-clamp-1">{post.category}</span>
          </nav>
        </div>

        {/* Article Header */}
        <header className="max-w-3xl mx-auto px-4 pt-3 pb-6 border-b border-apple-gray-200/60">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-[12px] font-semibold bg-orange-100 text-orange-700 px-3 py-1 rounded-lg">
              {post.category}
            </span>
            <span className="text-[12px] text-apple-gray-400">約 {post.readingMinutes} 分鐘</span>
            <span className="text-[12px] text-apple-gray-400">·</span>
            <span className="text-[12px] text-apple-gray-400">CarePilot 編輯團隊</span>
            <span className="text-[12px] text-apple-gray-400">·</span>
            <span className="text-[12px] text-apple-gray-400">更新 {post.updatedAt}</span>
          </div>
          <h1 className="text-[24px] sm:text-[30px] font-bold tracking-tight text-apple-gray-900 leading-snug mb-3">
            {post.title}
          </h1>
          <p className="text-[15px] text-apple-gray-500 leading-relaxed">
            {post.description}
          </p>
        </header>

        {/* 首段前試算入口：熱門文章多數人看不到文末，入口先給 */}
        {(post.relatedToolHref === "/" ||
          post.relatedToolHref.startsWith("/?") ||
          post.relatedToolHref.startsWith("/tools/") ||
          post.relatedToolHref.startsWith("https://taicalc.com/care/")) && (
          <BlogCalculatorCta
            slug={post.slug}
            href={post.relatedToolHref}
            label={post.relatedToolLabel}
            position="top"
            heading={post.ctaHeading}
            body={post.ctaBody}
          />
        )}

        {/* 30 秒重點（學 clause：先給答案再展開） */}
        {post.keyPoints && post.keyPoints.length > 0 && (
          <section aria-label="30 秒重點" className="max-w-3xl mx-auto px-4 pt-6">
            <div className="border-t-2 border-teal-700 pt-4">
              <h2 className="text-[15px] font-bold text-teal-800 mb-2">30 秒重點</h2>
              <ul className="space-y-1.5">
                {post.keyPoints.map((point) => (
                  <li key={point} className="flex items-start gap-2 text-[15px] text-apple-gray-800 leading-relaxed">
                    <span className="text-teal-700 font-bold shrink-0" aria-hidden="true">・</span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {/* Article Body */}
        <article className="max-w-3xl mx-auto px-4 py-6">
          {post.content.map((block, i) => renderBlock(block, i))}
          <aside className="mt-8 rounded-[14px] border border-emerald-200 bg-emerald-50/70 p-5 text-[13px] text-emerald-900">
            <div className="font-bold mb-2">資料核對與官方來源</div>
            <p className="leading-relaxed mb-2">政策數字最後核對：{POLICY_VERSION}。文中的例子是幫你理解用的，你家的資格和金額以照管中心核定為準。</p>
            <div className="flex flex-wrap gap-x-4 gap-y-2">
              <a href={POLICY_SOURCES.longTermCare} target="_blank" rel="noopener noreferrer" className="font-semibold underline underline-offset-2">衛福部長照額度表</a>
              <a href={POLICY_SOURCES.longTermCareAmendment} target="_blank" rel="noopener noreferrer" className="font-semibold underline underline-offset-2">長照 3.0 修正說明</a>
              <a href={POLICY_SOURCES.longTermCareTax} target="_blank" rel="noopener noreferrer" className="font-semibold underline underline-offset-2">財政部長照扣除額</a>
              {post.category === "外籍看護雇主" && (
                <>
                  <a href="https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=N0090027&flno=66" target="_blank" rel="noopener noreferrer" className="font-semibold underline underline-offset-2">管理辦法第 66 條（薪資明細）</a>
                  <a href="https://fw.wda.gov.tw/" target="_blank" rel="noopener noreferrer" className="font-semibold underline underline-offset-2">勞動力發展署外國人勞動權益網</a>
                  <a href="https://www.nhi.gov.tw/" target="_blank" rel="noopener noreferrer" className="font-semibold underline underline-offset-2">健保署負擔金額表</a>
                </>
              )}
            </div>
          </aside>
        </article>

        {/* FAQ Section */}
        {post.faq.length > 0 && (
          <section className="max-w-3xl mx-auto px-4 mb-6">
            <h2 className="text-[20px] font-bold text-apple-gray-900 mb-4">
              常見問題
            </h2>
            <div className="space-y-3">
              {post.faq.map((item, i) => (
                <div key={i} className="bg-white rounded-[14px] border border-apple-gray-200/60 p-6 shadow-sm">
                  <h3 className="text-[15px] font-bold text-apple-gray-900 mb-2">
                    Q: {item.q}
                  </h3>
                  <p className="text-[14px] text-apple-gray-600 leading-relaxed">
                    A: {item.a}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Tool CTA */}
        <BlogCalculatorCta
          slug={post.slug}
          href={post.relatedToolHref}
          label={post.relatedToolLabel}
          position="bottom"
          heading={post.ctaHeading}
          body={post.ctaBody}
        />

        {/* Related articles */}
        <section className="max-w-3xl mx-auto px-4 mt-8">
          <h2 className="text-[17px] font-bold text-apple-gray-900 mb-3">相關文章</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {getRelatedPosts(post).map((related) => (
              <Link
                key={related.slug}
                href={MOVED_BLOG_TO_TAICALC[related.slug] ?? `/blog/${related.slug}`}
                className="bg-white rounded-[14px] p-5 border border-apple-gray-200/60 shadow-sm hover:shadow-apple-warm hover:border-orange-200/60 transition-all group"
              >
                <span className="text-[11px] font-semibold bg-orange-50 text-orange-700 px-2 py-0.5 rounded-md">
                  {related.category}
                </span>
                <p className="text-[14px] font-semibold text-apple-gray-800 mt-2 mb-1 leading-snug line-clamp-2 group-hover:text-amber-800 transition-colors">
                  {related.title}
                </p>
                <span className="text-[13px] text-apple-orange font-medium">閱讀 →</span>
              </Link>
            ))}
          </div>
        </section>
      </main>
    </>
  );
}
