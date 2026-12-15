"use client";

import type { CareResult, PackageBreakdown } from "@/lib/careLogic";

/**
 * 四包錢橫條圖：每一包一條，綠色是政府出的、紅色是你自己出的那份。
 * 條的長短用「每月攤算」比（喘息是年額度、輔具是 3 年額度，都先攤到每月），
 * 金額寫各包原本的期間，避免把 3 年的錢看成一個月的錢。
 * 純 CSS 畫，不用圖表庫；金額同時寫成文字，不看顏色也讀得懂。
 */

const fmt = (n: number) => `$${Math.round(n).toLocaleString("zh-TW")}`;

interface Row {
  label: string;
  plain: string; // 一句白話：這包是幹嘛的
  period: string; // 金額的期間，如「每月」
  pkg: PackageBreakdown;
  monthlyQuota: number; // 攤到每月的額度，決定條的長短
  emptyText?: string;
}

function BarRow({ row, maxMonthly }: { row: Row; maxMonthly: number }) {
  const { pkg } = row;
  const widthPct = maxMonthly > 0 ? Math.max(2, (row.monthlyQuota / maxMonthly) * 100) : 0;
  const subsidyPct = pkg.quota > 0 ? (pkg.subsidy / pkg.quota) * 100 : 0;
  return (
    <div className="py-3 border-b border-hairline last:border-b-0">
      <div className="flex items-baseline justify-between gap-3 flex-wrap">
        <p className="text-[16px] font-semibold text-ink">
          {row.label}
          <span className="ml-2 text-[14px] font-normal text-ink2">{row.plain}</span>
        </p>
        <p className="text-[14px] text-ink2 tabular-nums">
          {row.period}額度 {fmt(pkg.quota)}
        </p>
      </div>
      {pkg.quota > 0 ? (
        <>
          <div
            className="mt-2 h-[22px] flex overflow-hidden rounded-[6px]"
            style={{ width: `${widthPct}%`, minWidth: "120px" }}
            role="img"
            aria-label={`${row.label}${row.period}額度 ${fmt(pkg.quota)}，政府出 ${fmt(pkg.subsidy)}，你自己出 ${fmt(pkg.copay)}`}
          >
            <div className="h-full bg-brand" style={{ width: `${subsidyPct}%` }} />
            <div className="h-full bg-outOfPocket flex-1" />
          </div>
          <p className="mt-1.5 text-[15px] tabular-nums">
            <span className="text-brand font-semibold">政府出 {fmt(pkg.subsidy)}</span>
            <span className="text-ink3 mx-2">·</span>
            <span className="text-outOfPocket font-semibold">你出 {fmt(pkg.copay)}</span>
          </p>
        </>
      ) : (
        <p className="mt-1.5 text-[15px] text-ink2">{row.emptyText ?? "這個等級暫時沒有這包額度。"}</p>
      )}
    </div>
  );
}

export default function FourPackagesChart({
  result,
  isForeignCaregiver = false,
}: {
  result: CareResult;
  isForeignCaregiver?: boolean;
}) {
  const b = result.breakdown;
  const rows: Row[] = [
    {
      label: "照顧服務",
      plain: isForeignCaregiver ? "請了外看，這包只剩原額度的三成" : "照服員到家幫忙，或去日照中心",
      period: "每月",
      pkg: b.care,
      monthlyQuota: b.care.quota,
      emptyText: "第 1 級暫時沒有照顧服務額度。狀況變了可以再申請評估。",
    },
    {
      label: "交通接送",
      plain: "去醫院、去日照中心的接送車",
      period: "每月",
      pkg: b.transport,
      monthlyQuota: b.transport.quota,
      emptyText: "第 2 級以上才有交通接送額度。",
    },
    {
      label: "喘息服務",
      plain: "讓照顧的家人休息，換別人來顧幾天",
      period: "每年",
      pkg: {
        quota: b.respiteYearlyQuota,
        // 年額度按月攤算的政府／自付乘回 12 個月，跟每月總額同一套算法
        subsidy: Math.round(b.respiteMonthly.subsidy * 12),
        copay: b.respiteMonthly.copay * 12,
      },
      monthlyQuota: b.respiteMonthly.quota,
      emptyText: "第 2 級以上才有喘息額度。",
    },
    {
      label: "輔具和居家改善",
      plain: "輪椅、助行器、浴室扶手這類",
      period: "每 3 年",
      pkg: b.assistive,
      monthlyQuota: b.assistive.quota / 36,
      emptyText: "第 2 級以上才有輔具額度。",
    },
  ];
  const maxMonthly = Math.max(...rows.map((r) => r.monthlyQuota), 0);

  return (
    <div data-testid="four-packages-chart">
      <div className="flex items-center gap-5 text-[14px] text-ink2 mb-1">
        <span className="inline-flex items-center gap-2">
          <span className="inline-block w-4 h-[10px] rounded-[3px] bg-brand" aria-hidden="true" />
          政府出的
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="inline-block w-4 h-[10px] rounded-[3px] bg-outOfPocket" aria-hidden="true" />
          你自己出的那份
        </span>
      </div>
      {rows.map((row) => (
        <BarRow key={row.label} row={row} maxMonthly={maxMonthly} />
      ))}
      <p className="mt-2 text-[13px] text-ink2 leading-relaxed">
        長條的長短是把每包攤到每月來比，所以輔具那條看起來短。金額寫的是各包原本的期間：照顧和交通是每月、喘息是每年、輔具是每 3 年。
      </p>
    </div>
  );
}

/** 住機構不用四包錢，改畫一條：月費裡政府出多少、你出多少。 */
export function InstitutionBar({
  subsidy,
  copay,
}: {
  subsidy: number;
  copay: number;
}) {
  const total = subsidy + copay;
  const subsidyPct = total > 0 ? (subsidy / total) * 100 : 0;
  return (
    <div data-testid="institution-bar" className="py-3">
      <div className="flex items-baseline justify-between gap-3 flex-wrap">
        <p className="text-[16px] font-semibold text-ink">
          機構月費
          <span className="ml-2 text-[14px] font-normal text-ink2">用平均月費估，實際看你選的那間</span>
        </p>
        <p className="text-[14px] text-ink2 tabular-nums">每月約 {fmt(total)}</p>
      </div>
      <div
        className="mt-2 h-[22px] flex overflow-hidden rounded-[6px]"
        role="img"
        aria-label={`機構每月約 ${fmt(total)}，政府補助 ${fmt(subsidy)}，你自己出 ${fmt(copay)}`}
      >
        <div className="h-full bg-brand" style={{ width: `${subsidyPct}%` }} />
        <div className="h-full bg-outOfPocket flex-1" />
      </div>
      <p className="mt-1.5 text-[15px] tabular-nums">
        <span className="text-brand font-semibold">政府補助 {fmt(subsidy)}</span>
        <span className="text-ink3 mx-2">·</span>
        <span className="text-outOfPocket font-semibold">你出 {fmt(copay)}</span>
      </p>
    </div>
  );
}
