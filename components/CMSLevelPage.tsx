import Icon, { type IconName } from "@/components/Icon";
import type { Metadata } from "next";
import Link from 'next/link';
import { CMS_LEVELS, CMS_LEVELS_STR, CARE_TYPES, CMS_LEVEL_INFO, type CMSLevel } from '@/constants/pseoData';
import { CMS_UNIQUE_CONTENT } from '@/constants/cmsUniqueContent';
import CMSUniqueSection from '@/components/CMSUniqueSection';
import { absoluteUrl, pageAlternates } from '@/lib/site';

const CARE_TYPE_NAMES: Record<string, { name: string; desc: string }> = {
  'home-care': { name: '居家照顧', desc: '專業照服員到宅服務' },
  'day-care': { name: '日間照顧', desc: '白天日照中心、晚上回家' },
  'foreign-caregiver': { name: '外籍看護', desc: '聘僱外籍監護工' },
  'institution': { name: '住宿機構', desc: '全日型長照機構' },
};

export interface PageProps {
  params: { level: string };
}

export async function generateStaticParams() {
  return CMS_LEVELS_STR.map((level) => ({
    level,
  }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const level = parseInt(params.level) as CMSLevel;
  const levelInfo = CMS_LEVEL_INFO[level];

  if (!levelInfo) {
    return {
      title: "無效頁面",
      robots: { index: false, follow: false },
      alternates: pageAlternates("/"),
    };
  }

  const pathname = `/cms${level}`;

  return {
    title: `CMS 第${level}級補助多少錢？長照 ${levelInfo.name} 補助試算 | 長照3.0`,
    description: `CMS 第${level}級（${levelInfo.name}）照顧服務額度每月 $${levelInfo.subsidy.toLocaleString()}。這頁列交通、輔具、喘息額度，點進四種照顧方式看第三類（一般戶）、第二類、第一類（列冊低收、中低收）各要自付多少。`,
    alternates: pageAlternates(pathname),
    keywords: [
      `CMS第${level}級補助`,
      `長照第${level}級`,
      `${levelInfo.name}`,
      `長照補助試算`,
      `CMS${level}級`,
    ],
    openGraph: {
      title: `CMS 第${level}級 長照補助試算`,
      description: `CMS 第${level}級照顧服務額度每月 $${levelInfo.subsidy.toLocaleString()}，補助與自付一次看。`,
      url: absoluteUrl(pathname),
    },
  };
}

export default function CMSLevelPage({ params }: PageProps) {
  const level = parseInt(params.level) as CMSLevel;
  const levelInfo = CMS_LEVEL_INFO[level];

  if (!levelInfo) {
    return <div>無效的CMS等級</div>;
  }

  const info = {
    monthly: levelInfo.subsidy,
    transport: levelInfo.hasTransport,
    respite: levelInfo.respite > 0 ? `$${levelInfo.respite.toLocaleString()}/年` : '無',
  };

  return (
    <main className="min-h-screen bg-apple-gray-50 pb-16">
      {/* Header */}
      <section className="bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50 px-4 pt-10 pb-10 text-center border-b border-orange-100/50">
        <div className="max-w-3xl mx-auto">
          <nav className="text-sm text-amber-700 mb-4">
            <Link href="/" className="hover:underline">首頁</Link>
            <span className="mx-2">/</span>
            <span>CMS 第{level}級</span>
          </nav>
          <div className="inline-flex items-center gap-2 bg-white/80 backdrop-blur-sm rounded-full px-4 py-2 shadow-sm mb-4 border border-orange-100 text-[13px] font-semibold text-amber-800">
            <Icon name="chart" size={15} /> 長照3.0補助試算
          </div>
          <h1 className="text-[32px] sm:text-[44px] font-bold tracking-normal text-apple-gray-900 mb-3 leading-tight">
            CMS 第{level}級<br />
            <span className="text-apple-orange mr-[0.04em]">{levelInfo.name}</span>補助多少？
          </h1>
          <p className="text-[16px] text-amber-900/70 leading-relaxed">
            第{level}級每月補助多少、自付多少，這頁一次列清楚。金額依衛福部額度，實際資格以照管中心核定為準。
          </p>
        </div>
      </section>

      {/* Subsidy Overview */}
      <section className="max-w-4xl lg:max-w-6xl mx-auto px-4 pt-8">
        <div className="bg-white rounded-[14px] shadow-apple-warm border border-apple-gray-200/60 overflow-hidden mb-6">
          <div className="bg-gradient-to-r from-amber-50 to-orange-50 px-5 sm:px-8 py-5 sm:py-6 border-b border-orange-100/50">
            <h2 className="text-[22px] font-bold text-apple-gray-900">
              第{level}級補助總覽
            </h2>
            <p className="text-[15px] text-amber-800/60 mt-1">
              {levelInfo.name} | 第三類（一般戶）自付 16%
            </p>
          </div>
          <div className="p-5 sm:p-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
              <div className="bg-green-50 rounded-[14px] p-4 sm:p-5 border border-green-200 text-center">
                <div className="text-[13px] text-green-700 font-medium mb-2">照顧服務</div>
                <div className="text-[24px] font-bold text-green-900">
                  {info.monthly > 0 ? `$${info.monthly.toLocaleString()}` : '$0'}
                </div>
                <div className="text-[11px] text-green-600 mt-1">/月</div>
              </div>
              <div className={`${info.transport ? 'bg-blue-50 border-blue-200' : 'bg-gray-50 border-gray-200'} rounded-[14px] p-4 sm:p-5 border text-center`}>
                <div className={`text-[13px] ${info.transport ? 'text-blue-700' : 'text-gray-500'} font-medium mb-2`}>交通接送</div>
                <div className={`text-[24px] font-bold ${info.transport ? 'text-blue-900' : 'text-gray-400'}`}>
                  {info.transport ? '$1,680～2,400' : '無'}
                </div>
                <div className={`text-[11px] ${info.transport ? 'text-blue-600' : 'text-gray-400'} mt-1`}>{info.transport ? '/月' : '需2級以上'}</div>
              </div>
              <div className="bg-purple-50 rounded-[14px] p-4 sm:p-5 border border-purple-200 text-center">
                <div className="text-[13px] text-purple-700 font-medium mb-2">輔具額度</div>
                <div className="text-[24px] font-bold text-purple-900">
                  {level >= 2 ? '$40,000～60,000' : '$0'}
                </div>
                <div className="text-[11px] text-purple-600 mt-1">每3年</div>
              </div>
              <div className="bg-amber-50 rounded-[14px] p-4 sm:p-5 border border-amber-200 text-center">
                <div className="text-[13px] text-amber-700 font-medium mb-2">喘息服務</div>
                <div className="text-[24px] font-bold text-amber-900">
                  {info.respite}
                </div>
                <div className="text-[11px] text-amber-600 mt-1">/年</div>
              </div>
            </div>
          </div>
        </div>

        {/* Care Type Comparison */}
        <h3 className="text-[22px] font-bold text-apple-gray-900 mb-4 text-center">
          四種照顧方式補助比較
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-6">
          {CARE_TYPES.map((type) => (
            <Link
              key={type}
              href={`/cms${level}/${type}`}
              className="bg-white rounded-[14px] p-5 sm:p-6 border border-apple-gray-200/50 hover:shadow-apple-warm hover:border-orange-200/60 transition-all group"
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h4 className="text-[17px] font-bold text-apple-gray-900 group-hover:text-amber-800 transition-colors">
                    {CARE_TYPE_NAMES[type]?.name}
                  </h4>
                  <p className="text-[13px] text-apple-gray-500 mt-1">
                    {CARE_TYPE_NAMES[type]?.desc}
                  </p>
                </div>
                <span className="text-[18px] text-apple-orange group-hover:translate-x-1 transition-transform">
                  →
                </span>
              </div>
              <div className="text-[14px] text-apple-gray-600">
                {type === 'foreign-caregiver'
                  ? '第一包額度 × 30%'
                  : type === 'institution'
                    ? (level >= 4 ? '住宿補助每月最高 $15,000' : '住宿補助另計（未達 4 級 $0）')
                    : '第一包完整額度'}
              </div>
            </Link>
          ))}
        </div>

        {/* 該級獨有內容（差異化：降低模板重複率） */}
        {CMS_UNIQUE_CONTENT[`cms${level}`] && (
          <CMSUniqueSection content={CMS_UNIQUE_CONTENT[`cms${level}`]} />
        )}

        {/* CTA */}
        <div className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-[14px] p-6 sm:p-8 border border-orange-100/60 text-center">
          <h3 className="text-[20px] font-bold text-apple-gray-900 mb-3">
            算你家實際要付多少
          </h3>
          <p className="text-[15px] text-amber-900/70 mb-4">
            選收入身分，馬上看政府補助與每月自付。
          </p>
          <Link
            href={`/?cms=${level}`}
            className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-apple-orange to-apple-pink text-white text-[16px] font-bold rounded-full shadow-lg shadow-orange-200/50 hover:shadow-xl transition-shadow"
          >
            <Icon name="calculator" size={18} /> 立即試算
          </Link>
        </div>
      </section>
    </main>
  );
}
