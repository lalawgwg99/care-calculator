import Icon, { type IconName } from "@/components/Icon";
import type { Metadata } from "next";
import Link from 'next/link';
import { CMS_LEVEL_INFO, CARE_TYPE_INFO, INCOME_TYPE_INFO, CMS_LEVELS_STR, CARE_TYPES, type CareType, type CMSLevel, type IncomeType } from '@/constants/pseoData';
import { CMS_UNIQUE_CONTENT } from '@/constants/cmsUniqueContent';
import CMSUniqueSection from '@/components/CMSUniqueSection';
import { absoluteUrl, pageAlternates } from '@/lib/site';
import { ASSISTIVE_DEVICE_GROUPS, TRANSPORT_REGIONS, copayAmount } from '@/lib/policyData';

interface PageProps {
  params: { level: string; 'care-type': string };
}

function parseCMSLevel(value?: string): CMSLevel {
  return parseInt((value || '').replace(/^cms/, ''), 10) as CMSLevel;
}

export async function generateStaticParams() {
  const params: { level: string; 'care-type': string }[] = [];
  CMS_LEVELS_STR.forEach((level) => {
    CARE_TYPES.forEach((type) => {
      params.push({ level, 'care-type': type });
    });
  });
  return params;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const level = parseCMSLevel(params.level);
  const careType = params['care-type'];
  const levelInfo = CMS_LEVEL_INFO[level];
  const careInfo = CARE_TYPE_INFO[careType as CareType];

  if (!levelInfo || !careInfo) {
    return { title: '無效頁面' };
  }

  const title = `CMS第${level}級${careInfo.name}補助多少錢？長照3.0每月補助與自付額試算`;
  const generalCalc = calculateSubsidy(level, careType as CareType, 'general');
  const description = generalCalc
    ? `CMS 第${level}級選${careInfo.name}：政府每月補助約 $${generalCalc.actualSubsidy.toLocaleString()}、第三類（一般戶）自付約 $${generalCalc.copay.toLocaleString()}。含交通、喘息、輔具額度與三類長照身分對照。`
    : `CMS 第${level}級選${careInfo.name}：補助與自付金額、三種收入身分對照，含交通、喘息、輔具額度。`;
  const pathname = `/cms${level}/${careType}`;

  return {
    title,
    description,
    alternates: pageAlternates(pathname),
    keywords: [
      `CMS第${level}級${careInfo.name}`,
      `長照${careInfo.name}補助`,
      `CMS${level}級補助`,
      `${levelInfo.name}補助試算`,
      `長照3.0${careInfo.name}`,
    ],
    openGraph: {
      title,
      description,
      type: 'article',
      url: absoluteUrl(pathname),
    },
  };
}

// 计算补助金额
function calculateSubsidy(level: CMSLevel, careType: CareType, incomeType: IncomeType) {
  const levelInfo = CMS_LEVEL_INFO[level];
  const careInfo = CARE_TYPE_INFO[careType];
  const incomeInfo = INCOME_TYPE_INFO[incomeType];

  if (!levelInfo || !careInfo || !incomeInfo) return null;

  // 住宿式機構不適用長照四包錢：CMS 4 級以上每月 15,000，未達 4 級為 0
  //（既有住民過渡條款每月 5,000 由頁面警示區塊文字說明；不扣自負額、不另加交通/喘息/輔具）
  if (careType === 'institution') {
    const baseSubsidy = level >= 4 ? 15000 : 0;
    return {
      baseSubsidy,
      copay: 0,
      actualSubsidy: baseSubsidy,
      transportSubsidy: 0,
      transportCopay: 0,
      assistiveDeviceQuota: 0,
      respiteMonthly: 0,
      respiteSubsidy: 0,
      respiteCopay: 0,
      totalSubsidy: baseSubsidy,
      totalCopay: 0,
    };
  }

  const baseSubsidy = Math.round(levelInfo.subsidy * careInfo.subsidyRate);
  const copayRate = incomeInfo.copayRate;
  // 自付依給付辦法附表五備註小數點後無條件捨去；補助＝額度−自付
  const copay = copayAmount(baseSubsidy, copayRate);
  const actualSubsidy = baseSubsidy - copay;

  const defaultTransportQuota = TRANSPORT_REGIONS.region1.monthlyQuota;
  const transportCopayRate = incomeType === 'general' ? TRANSPORT_REGIONS.region1.copayGeneral : incomeType === 'mid-low' ? TRANSPORT_REGIONS.region1.copayMidLow : 0;
  const transportCopay = levelInfo.hasTransport ? copayAmount(defaultTransportQuota, transportCopayRate) : 0;
  const transportSubsidy = levelInfo.hasTransport ? defaultTransportQuota - transportCopay : 0;
  const assistiveDeviceQuota = level >= 2 ? ASSISTIVE_DEVICE_GROUPS.group1.threeYearQuota : 0;
  const respiteYearly = levelInfo.respite;
  const respiteMonthly = Math.round(respiteYearly / 12);
  const respiteCopay = copayAmount(respiteYearly / 12, copayRate);
  const respiteSubsidy = respiteMonthly - respiteCopay;

  return {
    baseSubsidy,
    copay,
    actualSubsidy,
    transportSubsidy,
    transportCopay,
    assistiveDeviceQuota,
    respiteMonthly,
    respiteSubsidy,
    respiteCopay,
    totalSubsidy: actualSubsidy + transportSubsidy + respiteSubsidy,
    totalCopay: copay + transportCopay + respiteCopay,
  };
}

export default function CMSCareTypePage({ params }: PageProps) {
  const level = parseCMSLevel(params.level);
  const careType = params['care-type'] as CareType;
  const levelInfo = CMS_LEVEL_INFO[level];
  const careInfo = CARE_TYPE_INFO[careType];

  if (!levelInfo || !careInfo) {
    return <div className="p-8 text-center">無效的頁面參數</div>;
  }

  return (
    <main className="min-h-screen bg-apple-gray-50 pb-16">
      {/* Header */}
      <section className="bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50 px-4 pt-10 pb-10 text-center border-b border-orange-100/50">
        <div className="max-w-3xl mx-auto">
          <nav className="text-sm text-amber-700 mb-4">
            <Link href="/" className="hover:underline">首頁</Link>
            <span className="mx-2">/</span>
            <Link href={`/cms${level}`} className="hover:underline">CMS 第{level}級</Link>
            <span className="mx-2">/</span>
            <span>{careInfo.name}</span>
          </nav>
          <div className="inline-flex items-center gap-2 bg-white/80 backdrop-blur-sm rounded-full px-4 py-2 shadow-sm mb-4 border border-orange-100 text-[13px] font-semibold text-amber-800">
            <Icon name="chart" size={15} /> 長照3.0補助試算
          </div>
          <h1 className="text-[28px] sm:text-[36px] font-bold tracking-normal text-apple-gray-900 mb-3 leading-tight">
            CMS 第{level}級<br />
            <span className="text-apple-orange mr-[0.04em]">{careInfo.name}</span>補助多少？
          </h1>
          <p className="text-[15px] text-amber-900/70 leading-relaxed">
            {careInfo.description}
          </p>
        </div>
      </section>

      {/* Subsidy Calculation */}
      <section className="max-w-4xl lg:max-w-6xl mx-auto px-4 pt-8">
        <div className="bg-white rounded-[14px] shadow-apple-warm border border-apple-gray-200/60 overflow-hidden mb-6">
          <div className="bg-gradient-to-r from-amber-50 to-orange-50 px-5 sm:px-8 py-5 sm:py-6 border-b border-orange-100/50">
            <h2 className="text-[22px] font-bold text-apple-gray-900">
              {careInfo.name}補助計算（第三類・一般戶）
            </h2>
            <p className="text-[15px] text-amber-800/60 mt-1">
              {levelInfo.name} | 自負額比例 {level === 1 ? '無補助' : '16%'}
            </p>
          </div>
          <div className="p-5 sm:p-8">
            {level === 1 && careType !== 'institution' ? (
              <div className="text-center py-6">
                <div className="flex justify-center mb-3 text-apple-blue"><Icon name="info" size={44} /></div>
                <h3 className="text-[20px] font-bold text-apple-gray-900 mb-2">
                  CMS 第 1 級還沒有長照給付
                </h3>
                <p className="text-[15px] text-apple-gray-500">
                  第 1 級是未失能，不納入長照給付範圍；四包錢（照顧服務、交通接送、輔具、喘息）都要 2 級以上才有。可以先用社區巷弄長照站（C 據點）的預防延緩失能服務。<br />
                  現在能做的是打 1966，請照管中心轉介社區據點（共餐、健康促進、延緩失能課程）；狀況變差時可以申請複評。
                </p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-3 sm:gap-4 mb-6">
                  <div className="bg-green-50 rounded-[14px] p-4 sm:p-5 border border-green-200 text-center">
                    <div className="text-[13px] text-green-700 font-medium mb-2">政府每月補助</div>
                    <div className="text-[32px] font-bold text-green-900">
                      ${calculateSubsidy(level, careType, 'general')?.actualSubsidy.toLocaleString() || '0'}
                    </div>
                    <div className="text-[12px] text-green-600 mt-1">照顧服務</div>
                  </div>
                  <div className="bg-red-50 rounded-[14px] p-4 sm:p-5 border border-red-200 text-center">
                    <div className="text-[13px] text-red-700 font-medium mb-2">你每月自付</div>
                    <div className="text-[32px] font-bold text-red-900">
                      ${calculateSubsidy(level, careType, 'general')?.copay.toLocaleString() || '0'}
                    </div>
                    <div className="text-[12px] text-red-600 mt-1">自負額16%</div>
                  </div>
                </div>

                {careType === 'foreign-caregiver' && (
                  <div className="bg-amber-50 rounded-[14px] p-4 sm:p-5 border border-amber-200 mb-5">
                    <div className="flex items-start gap-3">
                      <Icon name="alert" size={24} />
                      <div>
                        <h4 className="text-[15px] font-bold text-amber-900 mb-1">外籍看護補助說明</h4>
                        <p className="text-[13px] text-amber-800 leading-relaxed">
                          請外籍看護後，照顧服務額度只剩 30%：第{level}級從 ${CMS_LEVEL_INFO[level].subsidy.toLocaleString()} 變成 ${Math.floor(CMS_LEVEL_INFO[level].subsidy * 0.3).toLocaleString()} 元。
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {careType === 'institution' && (
                  <div className="bg-rose-50 rounded-[14px] p-4 sm:p-5 border border-rose-200 mb-5">
                    <div className="flex items-start gap-3">
                      <Icon name="alert" size={24} />
                      <div>
                        <h4 className="text-[15px] font-bold text-rose-900 mb-1">住宿機構補助另計</h4>
                        <p className="text-[13px] text-rose-800 leading-relaxed">
                          住機構不走四包錢，補助是另一套：CMS 4 級以上（或中度以上身障證明）每月 NT$15,000、全年最高 NT$180,000（2026 年 9 月新制，按月認列）；2023/1/1 前已入住、未達 4 級的既有住民每月 NT$5,000。CMS 1～3 級新入住沒有這筆補助。
                          {' '}<Link href="/blog/institution-subsidy-18k-2026-new" className="font-bold underline">查看 2026 年新制申請攻略 →</Link>
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Detailed Breakdown */}
                <h3 className="text-[18px] font-bold text-apple-gray-900 mb-3">補助明細</h3>
                <div className="space-y-2">
                  {levelInfo.hasTransport && careType !== 'institution' && (
                    <div className="flex justify-between items-center py-3 border-b border-gray-100">
                      <span className="text-[15px] text-apple-gray-600">交通接送服務（第一區試算）</span>
                      <span className="text-[15px] font-semibold text-green-700">
                        補助 ${calculateSubsidy(level, careType, 'general')?.transportSubsidy.toLocaleString()} / 自付 ${calculateSubsidy(level, careType, 'general')?.transportCopay.toLocaleString()}
                      </span>
                    </div>
                  )}
                  {levelInfo.respite > 0 && careType !== 'institution' && (
                    <div className="flex justify-between items-center py-3 border-b border-gray-100">
                      <span className="text-[15px] text-apple-gray-600">喘息服務（月攤）</span>
                      <span className="text-[15px] font-semibold text-green-700">
                        補助 ${calculateSubsidy(level, careType, 'general')?.respiteSubsidy.toLocaleString()} / 自付 ${calculateSubsidy(level, careType, 'general')?.respiteCopay.toLocaleString()}
                      </span>
                    </div>
                  )}
                  {level >= 2 && careType !== 'institution' && (
                    <div className="flex justify-between items-center py-3">
                      <span className="text-[15px] text-apple-gray-600">輔具及無障礙改造</span>
                      <span className="text-[15px] font-semibold text-blue-700">
                        每 3 年 $40,000～$60,000（2 級以上相同）
                      </span>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Income Type Comparison */}
        <h3 className="text-[20px] font-bold text-apple-gray-900 mb-4 text-center">
          不同身分補助比較
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4 mb-6">
          {(['general', 'mid-low', 'low'] as const).map((income) => {
            const calc = calculateSubsidy(level, careType, income);
            return (
              <div key={income} className="bg-white rounded-[14px] p-5 sm:p-6 border border-apple-gray-200/50">
                <h4 className="text-[16px] font-bold text-apple-gray-900 mb-2">
                  {INCOME_TYPE_INFO[income].name}
                </h4>
                <p className="text-[12px] text-apple-gray-500 mb-4">
                  自負額 {income === 'general' ? '16%' : income === 'mid-low' ? '5%' : '0%'}
                </p>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-[13px] text-apple-gray-600">月補助</span>
                    <span className="text-[14px] font-bold text-green-700">
                      ${calc?.actualSubsidy.toLocaleString() || '0'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[13px] text-apple-gray-600">月自付</span>
                    <span className="text-[14px] font-bold text-red-700">
                      ${calc?.copay.toLocaleString() || '0'}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* 該級＋該照顧方式獨有內容（差異化：降低模板重複率） */}
        {CMS_UNIQUE_CONTENT[`cms${level}/${careType}`] && (
          <CMSUniqueSection content={CMS_UNIQUE_CONTENT[`cms${level}/${careType}`]} />
        )}

        {/* CTA */}
        <div className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-[14px] p-6 sm:p-8 border border-orange-100/60 text-center">
          <h3 className="text-[20px] font-bold text-apple-gray-900 mb-3">
            算你家實際要付多少
          </h3>
          <p className="text-[15px] text-amber-900/70 mb-4">
            選收入身分，馬上看政府補助與每月自付；要看 5 年總支出，試算完會一起算給你。
          </p>
          <Link
            href={`/?cms=${level}&income=${careType === 'foreign-caregiver' ? 'general' : 'general'}`}
            className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-apple-orange to-apple-pink text-white text-[16px] font-bold rounded-full shadow-lg shadow-orange-200/50 hover:shadow-xl transition-shadow"
          >
            <Icon name="calculator" size={18} /> 立即試算長照補助
          </Link>
        </div>

        {/* Related Links */}
        <div className="mt-6">
          <h3 className="text-[18px] font-bold text-apple-gray-900 mb-3">相關頁面</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {CARE_TYPES.filter(t => t !== careType).map((type) => (
              <Link
                key={type}
                href={`/cms${level}/${type}`}
                className="bg-white rounded-[16px] p-4 border border-apple-gray-200/50 hover:border-orange-200/60 transition-all text-center group"
              >
                <div className="text-[14px] font-semibold text-apple-gray-700 group-hover:text-amber-800 transition-colors">
                  {CARE_TYPE_INFO[type].name}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
