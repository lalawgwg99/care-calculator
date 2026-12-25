import type { Metadata } from "next";
import Link from 'next/link';
import Icon from '@/components/Icon';
import { TAIWAN_CITIES } from '@/constants/pseoData';
import { absoluteUrl, pageAlternates } from '@/lib/site';
import {
  POLICY_SOURCES,
  TRANSPORT_REGIONS,
  CMS_CARE_QUOTAS,
  CO_PAY_RATES,
  copayAmount,
} from '@/lib/policyData';
import { faqPageSchema } from '@/lib/structuredData';
import { CITY_CARE_CENTER_PHONE, CITY_TRANSPORT_REGION, REMOTE_TOWNSHIPS } from '@/lib/cityTransport';

interface PageProps {
  params: { city: string };
}

function cityData(slug: string) {
  const city = TAIWAN_CITIES.find((c) => c.slug === slug);
  const regionKey = CITY_TRANSPORT_REGION[slug];
  if (!city || !regionKey) return null;
  return { city, regionKey, transport: TRANSPORT_REGIONS[regionKey] };
}

const fmt = (n: number) => n.toLocaleString('zh-TW');

export async function generateStaticParams() {
  return TAIWAN_CITIES.map((city) => ({ city: city.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const data = cityData(params.city);
  if (!data) return { title: '無效頁面' };
  const { city, transport } = data;
  const title = `${city.name}長照補助怎麼申請？交通接送每月 ${fmt(transport.monthlyQuota)} 元`;
  const description = `${city.name}長照申請打 1966，照管專員到府評估 CMS 等級。${city.name}交通接送屬${transport.label}，每月額度 ${fmt(transport.monthlyQuota)} 元、一般戶自付 ${Math.round(transport.copayGeneral * 100)}%；照顧額度 CMS 2 級 10,020 元到 8 級 36,180 元，各級補助與自付一次看。`;
  const pathname = `/${params.city}/長照補助`;
  return {
    title,
    description,
    alternates: pageAlternates(pathname),
    keywords: [
      `${city.name}長照`,
      `${city.name}長照補助`,
      `${city.name}長照申請`,
      `${city.name}交通接送`,
      `${city.name}照顧管理中心`,
      `${city.name}1966`,
    ],
    openGraph: {
      images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "CarePilot 長照領航員" }],
      title,
      description,
      type: 'website',
      url: absoluteUrl(pathname),
    },
    other: { 'geo.region': 'TW', 'geo.placename': city.name },
  };
}

export default function CityLTCPage({ params }: PageProps) {
  const data = cityData(params.city);
  if (!data) return <div className="p-8 text-center">無效的縣市參數</div>;
  const { city, regionKey, transport } = data;
  const remote = REMOTE_TOWNSHIPS[params.city];
  const centerPhone = CITY_CARE_CENTER_PHONE[params.city];
  const copayGeneralPct = Math.round(transport.copayGeneral * 100);
  const transportCopay = copayAmount(transport.monthlyQuota, transport.copayGeneral);
  const sameRegionCities = TAIWAN_CITIES.filter(
    (c) => c.region === city.region && c.slug !== params.city,
  );

  const faqs = [
    {
      q: `${city.name}長照怎麼申請？`,
      a: `手機或市話直接撥 1966 長照服務專線，或向${city.name}長期照顧管理中心提出申請。受理後照管專員會到家裡評估失能等級（CMS 2 到 8 級才有給付），再一起排照顧計畫，不用自己先跑醫院開證明。`,
    },
    {
      q: `${city.name}長照補助每月多少？`,
      a: `照顧及專業服務額度全國一致：CMS 2 級每月 10,020 元、4 級 18,580 元、8 級 36,180 元。一般戶（第三類）自付 16%，以 4 級為例每月最多自付 2,972 元、政府補助 15,608 元；實際用多少算多少，沒用滿不用繳滿。`,
    },
    {
      q: `${city.name}交通接送補助多少？`,
      a: `${city.name}屬交通接送${transport.label}，每月額度 ${fmt(transport.monthlyQuota)} 元，用在往返住家與醫療院所就醫、復健或透析。一般戶自付 ${copayGeneralPct}%，額度用滿每月自付 ${fmt(transportCopay)} 元；第二類自付 ${Math.round(transport.copayMidLow * 100)}%，第一類免自付。${remote ? `另外${remote}屬偏遠地區，額度提高為每月 2,400 元、一般戶自付 21%。` : ''}`,
    },
  ];

  return (
    <main className="min-h-screen bg-apple-gray-50 pb-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqPageSchema(faqs)) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "GovernmentOrganization",
            "name": `${city.name}長期照顧管理中心`,
            "description": `${city.name}長期照顧服務申請與評估窗口，申請專線 1966。`,
            "telephone": "1966",
            "areaServed": {
              "@type": "City",
              "name": city.name,
              "containedInPlace": { "@type": "Country", "name": "台灣" },
            },
          }),
        }}
      />

      <section className="bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50 px-4 pt-10 pb-10 border-b border-orange-100/50">
        <div className="max-w-3xl mx-auto">
          <nav className="text-sm text-amber-700 mb-4">
            <Link href="/" className="hover:underline">首頁</Link>
            <span className="mx-2">/</span>
            <span>{city.name}長照</span>
          </nav>
          <h1 className="text-[32px] sm:text-[44px] font-bold tracking-tight text-apple-gray-900 mb-4 leading-tight">
            {city.name}長照補助怎麼申請？
          </h1>
          <p className="text-[17px] text-amber-900/80 leading-relaxed">
            {city.name}長照申請打 <strong>1966</strong> 就好，照管專員到府評估等級。
            {city.name}交通接送屬{transport.label}，每月額度{' '}
            <strong>{fmt(transport.monthlyQuota)} 元</strong>，一般戶自付 {copayGeneralPct}%；
            照顧額度依 CMS 等級每月 10,020 到 36,180 元，全國一致。
          </p>
          <div className="mt-6 flex flex-wrap items-end gap-x-8 gap-y-3">
            <div>
              <div className="text-[13px] text-amber-800 font-medium">交通接送每月額度（{transport.label}）</div>
              <div className="text-[48px] leading-none font-bold text-apple-gray-900">
                ${fmt(transport.monthlyQuota)}
              </div>
              <div className="text-[13px] text-amber-900/70 mt-1">
                一般戶自付 {copayGeneralPct}%，用滿每月自付 ${fmt(transportCopay)}
              </div>
            </div>
            <a
              href="tel:1966"
              className="inline-flex items-center gap-2 px-6 py-3.5 bg-apple-gray-900 text-white text-[16px] font-bold rounded-[10px] min-h-[44px]"
            >
              <Icon name="phone" size={18} />撥 1966 申請
            </a>
          </div>
          {remote && (
            <p className="mt-4 text-[14px] text-amber-900/70 leading-relaxed">
              住在{remote}的家庭屬偏遠地區，交通接送額度提高為每月 2,400 元、一般戶自付 21%。
            </p>
          )}
          {regionKey === 'region4' && (
            <p className="mt-4 text-[14px] text-amber-900/70 leading-relaxed">
              {city.name}全縣屬偏遠縣市，交通接送額度是四區中最高的每月 2,400 元。
            </p>
          )}
        </div>
      </section>

      <section className="max-w-3xl mx-auto px-4 pt-10">
        <h2 className="text-[24px] font-bold text-apple-gray-900 mb-3">在{city.name}申請，三步就好</h2>
        <ol className="text-[16px] leading-relaxed text-apple-gray-700 space-y-2 list-decimal pl-6">
          <li>撥 <strong>1966</strong>{centerPhone ? <>，或打{city.name}長期照顧管理中心 <a href={`tel:${centerPhone.phone.replace(/-/g, '')}`} className="underline font-semibold">{centerPhone.phone}</a>{centerPhone.note ? `（${centerPhone.note}）` : ''}（查證 2026-12-25）</> : <>，或向{city.name}長期照顧管理中心提出申請</>}，說清楚家人狀況。</li>
          <li>照管專員到家裡評估，判定 CMS 等級（2 到 8 級才有給付額度）。</li>
          <li>一起排照顧計畫：居家服務、日照、交通接送、輔具、喘息，照計畫使用、按自付比率繳費。</li>
        </ol>
        <p className="mt-3 text-[14px] text-apple-gray-500 leading-relaxed">
          服務單位名單可在衛福部長照專區查：
          <a href={POLICY_SOURCES.longTermCare} target="_blank" rel="noopener noreferrer" className="underline">
            1966.gov.tw
          </a>
          。補助額度與分區依《長期照顧服務申請及給付辦法》附表二、三、五。
        </p>

        <h2 className="text-[24px] font-bold text-apple-gray-900 mt-12 mb-2">各等級補助速覽</h2>
        <p className="text-[15px] text-apple-gray-600 mb-4">
          照顧及專業服務每月額度，點等級帶入首頁試算看四種照顧方式各花多少。一般戶自付 16%，下表為額度用滿時的最多自付。
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-[15px] border-collapse">
            <thead>
              <tr className="text-left text-apple-gray-500 border-b border-apple-gray-200">
                <th className="py-2 pr-3 font-medium">CMS 等級</th>
                <th className="py-2 pr-3 font-medium text-right">每月額度</th>
                <th className="py-2 pr-3 font-medium text-right">一般戶最多自付</th>
                <th className="py-2 font-medium text-right">政府補助</th>
              </tr>
            </thead>
            <tbody>
              {([2, 3, 4, 5, 6, 7, 8] as const).map((level) => {
                const quota = CMS_CARE_QUOTAS[level];
                const copay = copayAmount(quota, CO_PAY_RATES.general.care);
                return (
                  <tr key={level} className="border-b border-apple-gray-100">
                    <td className="py-2.5 pr-3">
                      <Link href={`/?cms=${level}`} className="font-semibold text-apple-gray-900 underline decoration-orange-300 underline-offset-4">
                        CMS {level} 級
                      </Link>
                    </td>
                    <td className="py-2.5 pr-3 text-right">${fmt(quota)}</td>
                    <td className="py-2.5 pr-3 text-right">${fmt(copay)}</td>
                    <td className="py-2.5 text-right">${fmt(quota - copay)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-[14px] text-apple-gray-500 leading-relaxed">
          第二類（領中低收入老人生活津貼第 2 款或身心障礙者生活補助）自付 5%，第一類（列冊低收、中低收）免自付。自付金額小數點後無條件捨去。
        </p>

        <h2 className="text-[24px] font-bold text-apple-gray-900 mt-12 mb-4">照顧開始之後，每月要用的</h2>
        <div className="divide-y divide-apple-gray-200 border-y border-apple-gray-200">
          {[
            {
              href: '/tools/caregiver-payslip',
              title: '外籍看護雙語薪資單產生器',
              body: '填月薪和休假天數，產出中文＋印尼／越南／英文薪資單，印出來讓看護簽收。',
            },
            {
              href: '/tools/family-split',
              title: '照顧費家人分攤',
              body: '兄弟姊妹先講好比例，自動算誰給誰多少，結算表傳家族 LINE 群組。',
            },
            {
              href: '/blog/foreign-caregiver-payslip-guide',
              title: '外籍看護薪資單怎麼寫？',
              body: '雙語明細必備欄位與範例，雇主每月發薪前看一次。',
            },
            {
              href: '/blog/foreign-caregiver-employer-costs',
              title: '請外籍看護每月還要付什麼？',
              body: '就業安定費、健保、職災誰付多少，一次算清楚。',
            },
          ].map((item) => (
            <Link key={item.href} href={item.href} className="flex items-center justify-between gap-4 py-4 min-h-[44px] group">
              <span>
                <span className="block text-[17px] font-semibold text-apple-gray-900 group-hover:text-apple-orange">{item.title}</span>
                <span className="block text-[14px] text-apple-gray-500 mt-0.5">{item.body}</span>
              </span>
              <span aria-hidden className="text-apple-gray-400 text-[20px]">→</span>
            </Link>
          ))}
        </div>

        <h2 className="text-[24px] font-bold text-apple-gray-900 mt-12 mb-4">{city.name}長照常見問題</h2>
        <div className="space-y-6">
          {faqs.map((faq) => (
            <div key={faq.q}>
              <h3 className="text-[17px] font-bold text-apple-gray-900 mb-1.5">{faq.q}</h3>
              <p className="text-[15px] leading-relaxed text-apple-gray-700">{faq.a}</p>
            </div>
          ))}
        </div>

        {sameRegionCities.length > 0 && (
          <>
            <h2 className="text-[20px] font-bold text-apple-gray-900 mt-12 mb-3">同區域其他縣市</h2>
            <div className="flex flex-wrap gap-x-5 gap-y-2">
              {sameRegionCities.map((c) => (
                <Link key={c.slug} href={`/${c.slug}/長照補助`} className="text-[15px] text-apple-gray-700 underline decoration-orange-300 underline-offset-4 min-h-[44px] inline-flex items-center">
                  {c.name}長照補助
                </Link>
              ))}
            </div>
          </>
        )}
      </section>
    </main>
  );
}
