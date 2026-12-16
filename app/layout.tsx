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

// FAQ structured data for search engine rich snippets
const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "什麼是長照 2.0 / 3.0？跟我有什麼關係？",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "長照是政府給失能、失智者的照顧服務。長照 3.0 分三階段上路：2025 年 9 月放寬外看家庭使用日照與家托，2026 年 1 月擴大對象（全年齡失智失能、急性後期照護），2026 年 7 月智慧科技輔具租賃第二組上路。能不能申請、補助多少，照管中心依 CMS 等級、身分、服務項目核定。"
      }
    },
    {
      "@type": "Question",
      "name": "我要怎麼申請長照服務？",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "打 1966（前 5 分鐘免費）。專員到府評等級、訂照顧計畫，再安排簽約。從打電話到開始服務，一般經驗約 2～4 週（視各縣市案量而定）。"
      }
    },
    {
      "@type": "Question",
      "name": "CMS 等級是什麼？要怎麼知道長輩是幾級？",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "CMS 是評失能程度的量表，1～8 級，級數越高、補助越多。你不用自己判斷，打 1966 就有人到府評。本站可先快速預估。"
      }
    },
    {
      "@type": "Question",
      "name": "長照補助的四包錢是什麼意思？",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "四包是：1 照顧及專業服務、2 交通接送、3 輔具及居家無障礙改善、4 喘息服務。交通每月 1,680～2,400 元，看居住地。輔具從 2026 年 7 月起分每 3 年 4 萬元、6 萬元兩組，資格由照管中心核定。"
      }
    },
    {
      "@type": "Question",
      "name": "聘外籍看護還能申請長照補助嗎？",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "可以。照顧及專業服務用原額度的 30%，不能用一般居家服務。2025 年 9 月起，原額度內可用日間照顧或家庭托顧。交通、輔具與無障礙評估、外籍看護休假時的喘息服務，符合資格也能申請。"
      }
    }
  ]
};

// HowTo structured data for application process
const howToJsonLd = {
  "@context": "https://schema.org",
  "@type": "HowTo",
  "name": "如何申請台灣長照 3.0 服務",
  "description": "從打 1966 到開始接受長照服務的申請流程。",
  "totalTime": "P4W",
  "step": [
    {
      "@type": "HowToStep",
      "name": "打長照專線 1966",
      "text": "打 1966，告知長輩的失能狀況，預約照管專員到府評估。前 5 分鐘免費，週一至五 8:30-12:00、13:30-17:30。",
      "position": 1
    },
    {
      "@type": "HowToStep",
      "name": "等待到府評估",
      "text": "照管專員到府做 CMS 評估（約 1-2 小時），評長輩的失能等級。通常 7-14 天內安排。",
      "position": 2
    },
    {
      "@type": "HowToStep",
      "name": "收到評估結果",
      "text": "約 5-10 個工作天後收到評估結果，確認 CMS 等級和補助額度。",
      "position": 3
    },
    {
      "@type": "HowToStep",
      "name": "訂照顧計畫並簽約",
      "text": "照管專員協助選服務單位，完成簽約。",
      "position": 4
    },
    {
      "@type": "HowToStep",
      "name": "開始接受長照服務",
      "text": "簽約後 3-5 個工作天開始提供服務。",
      "position": 5
    }
  ]
};

// JSON-LD structured data for search engines
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  "name": "CarePilot 長照領航員",
  "description": "台灣長照 3.0 補助試算：輸入 CMS 等級和收入身分，算出政府補助和每月自付，比較四種照顧方式。",
  "applicationCategory": "FinanceApplication",
  "operatingSystem": "Any",
  "offers": {
    "@type": "Offer",
    "price": "0",
    "priceCurrency": "TWD",
  },
  "inLanguage": "zh-TW",
  "isAccessibleForFree": true,
  "about": {
    "@type": "GovernmentService",
    "name": "台灣長期照顧服務",
    "serviceType": "長期照顧補助",
    "jurisdiction": {
      "@type": "Country",
      "name": "台灣",
    },
  },
  "provider": {
    "@type": "Organization",
    "name": "CarePilot 長照領航員",
    "url": BASE_URL,
  },
};

// FAQ JSON-LD for voice search and featured snippets
const voiceFaqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "長照 3.0 四包錢是什麼？",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "四包是：1 照顧及專業服務、2 交通接送、3 輔具及居家無障礙改善、4 喘息服務。交通每月 1,680～2,400 元，看居住地。輔具從 2026 年 7 月起分每 3 年 4 萬元、6 萬元兩組，資格由照管中心核定。",
      },
    },
    {
      "@type": "Question",
      "name": "如何申請長照補助？",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "打 1966，或到各縣市照管中心申請。專員會到府評估失能等級，再依等級和身分核定補助。從打電話到開始服務，一般經驗約 2～4 週（視各縣市案量而定）。",
      },
    },
    {
      "@type": "Question",
      "name": "外籍看護工補助有多少？",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "請外籍看護後，照顧及專業服務用原核定額度的 30%，自付額再依收入身分計算；交通、輔具、喘息等其他服務，依個案資格核定。",
      },
    },
    {
      "@type": "Question",
      "name": "喘息服務每年有多少補助？",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "喘息服務額度：CMS 2-6 級每年 32,340 元，CMS 7-8 級每年 48,510 元。自付比例依長照身分別（給付辦法第 14 條）：第三類（一般戶）16%、第二類（中低老人津貼／身障生活補助）5%、第一類（列冊低收、中低收）0%。",
      },
    },
  ],
};

// BreadcrumbList JSON-LD
const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "itemListElement": [
    {
      "@type": "ListItem",
      "position": 1,
      "name": "首頁",
      "item": BASE_URL,
    },
    {
      "@type": "ListItem",
      "position": 2,
      "name": "長照補助試算",
      "item": BASE_URL,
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

        {/* Favicon and app icons */}
        <link rel="icon" href="/icon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />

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
        {/* Cloudflare Web Analytics 由 Pages 自動注入（2026-12-16 健檢確認邊緣已注入一份，
            手動再埋會雙份重複計數，故不在此手動載入 beacon） */}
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
