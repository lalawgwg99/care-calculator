import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import NavBar from "@/components/NavBar";
import Footer from "@/components/Footer";
import { SITE_URL, pageAlternates } from "@/lib/site";

const BASE_URL = SITE_URL;

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: {
    default: "CarePilot 長照領航員 | 快速試算政府補助與自付額",
    template: "%s | CarePilot 長照領航員",
  },
  description: "台灣長照 3.0 補助試算：輸入 CMS 1-8 級和收入身分，算出政府補助和每月自付，比較居家、日照、外看、機構四種照顧方式。",
  keywords: ["長照", "長照補助", "長照2.0", "長照3.0", "CMS等級", "居家照顧", "外籍看護", "住宿式機構", "日間照顧", "長照試算", "政府補助", "1966", "長照四包錢", "喘息服務", "輔具補助"],
  manifest: "/site.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  authors: [{ name: "CarePilot 團隊" }],
  creator: "CarePilot 長照領航員",
  publisher: "CarePilot 長照領航員",
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
  },
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    title: "CarePilot 長照領航員 — 30 秒算出政府補助多少",
    description: "輸入失能等級和收入身分，30 秒算出居家、日照、機構、外看的補助和自付。",
    url: BASE_URL,
    siteName: "CarePilot 長照領航員",
    locale: "zh_TW",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "CarePilot 長照領航員",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "CarePilot 長照領航員 — 30 秒算出政府補助多少",
    description: "比較居家、日照、機構、外看四種方案，5 年財務預測一次看清。",
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  alternates: {
    ...pageAlternates("/"),
  },
  other: {
    "apple-mobile-web-app-capable": "yes",
    "apple-mobile-web-app-title": "長照試算",
    "geo.region": "TW",
    "geo.placename": "Taiwan",
    "distribution": "global",
    "rating": "general",
  },
};

// 全站結構化資料：組織、網站與試算工具本體。只標真實存在的內容，不加假評論假價格。
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${BASE_URL}/#organization`,
      name: "CarePilot 長照領航員",
      url: BASE_URL,
    },
    {
      "@type": "WebSite",
      "@id": `${BASE_URL}/#website`,
      name: "CarePilot 長照領航員",
      url: BASE_URL,
      inLanguage: "zh-TW",
      publisher: { "@id": `${BASE_URL}/#organization` },
    },
    {
      "@type": "WebApplication",
      "@id": `${BASE_URL}/#app`,
      name: "CarePilot 長照領航員",
      description:
        "台灣長照 3.0 補助試算：輸入 CMS 等級和收入身分，算出政府補助和每月自付，比較四種照顧方式。",
      url: BASE_URL,
      applicationCategory: "FinanceApplication",
      operatingSystem: "Any",
      offers: { "@type": "Offer", price: "0", priceCurrency: "TWD" },
      inLanguage: "zh-TW",
      isAccessibleForFree: true,
    },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-TW">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="theme-color" content="#FCF5EE" />
        <meta name="color-scheme" content="light dark" />

        {/* Preconnect to external domains for performance */}
        <link rel="preconnect" href="https://www.googletagmanager.com" />
        <link rel="preconnect" href="https://www.google-analytics.com" />


        {/* Primary structured data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="antialiased bg-surface text-[17px] text-ink">
        {process.env.NEXT_PUBLIC_GA_ID && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${process.env.NEXT_PUBLIC_GA_ID}`}
              strategy="afterInteractive"
            />
            <Script id="google-analytics" strategy="afterInteractive">{`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              // 內部流量標記：自己人的裝置開一次 https://carepilot1966.com/?internal=1
              // 就會記住，之後的瀏覽都標成 internal，GA 後台篩選器可排除；
              // 開 ?internal=0 可清除。一般訪客沒旗標，完全不受影響。
              try {
                var internalParam = new URLSearchParams(window.location.search).get('internal');
                if (internalParam === '1') localStorage.setItem('carepilot_internal', '1');
                else if (internalParam === '0') localStorage.removeItem('carepilot_internal');
              } catch (e) {}
              var gaConfig = {
                page_path: window.location.pathname,
                // 跨網域串連：與 TaiCalc 長照專區互點時延續同一工作階段
                linker: { domains: ['carepilot1966.com', 'taicalc.com'] }
              };
              try {
                if (localStorage.getItem('carepilot_internal') === '1') gaConfig.traffic_type = 'internal';
              } catch (e) {}
              gtag('config', '${process.env.NEXT_PUBLIC_GA_ID}', gaConfig);
            `}</Script>
          </>
        )}
        {/* Cloudflare Web Analytics（與 GA 對照分真人/機器人；只在正式站裝，preview 不送）。
            2026-12-16 曾因 Pages 自動注入一份而移除手動版避免雙份；2026-12-22 健檢發現
            自動注入已消失（正式站 HTML 無 beacon），故把手動版裝回（同 token）。 */}
        {process.env.NEXT_PUBLIC_GA_ID && (
          <Script
            src="https://static.cloudflareinsights.com/beacon.min.js"
            strategy="afterInteractive"
            data-cf-beacon={'{"token": "9a6f764c9f704c04a5f3d7a43a5c45c3"}'}
          />
        )}
        {/* 無障礙：跳至主要內容 */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-[100] focus:bg-field focus:text-ink focus:px-4 focus:py-2 focus:rounded-lg focus:shadow-lg focus:text-[14px] focus:font-semibold"
        >
          跳至主要內容
        </a>
        <NavBar />
        <ErrorBoundary>
          <main id="main-content">
            {children}
          </main>
        </ErrorBoundary>
        <Footer />
        {/* Affiliates.One 聯盟網 Ad Link（與 TaiCalc/Home365 同一支，自動把蝦皮等通路連結轉分潤） */}
        <Script id="affiliates-one-adlink" strategy="afterInteractive">{`
          var ConverlyCustomData = {channelId: null};
          var s = document.createElement('script');
          s.async = true; s.defer = true;
          s.src = 'https://cdn.adotone.com/production/adlinks/4ea56ffe4bad67dafd901913775122aea1146c6fa54272db72d29a95b0e9190f.js';
          document.body.appendChild(s);
        `}</Script>
      </body>
    </html>
  );
}
