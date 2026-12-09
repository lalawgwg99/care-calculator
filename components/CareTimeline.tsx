"use client";

import Icon, { type IconName } from "@/components/Icon";
import { CARE_TIMELINE } from "@/constants/conditionData";
import type { ConditionId } from "@/lib/conditionProfiles";

function fmt(n: number) {
  return new Intl.NumberFormat("zh-TW", { style: "currency", currency: "TWD", maximumFractionDigits: 0 }).format(n);
}

interface CareTimelineProps {
  selectedConditions?: ConditionId[];
  currentCmsLevel?: number;
}

export default function CareTimeline({ selectedConditions: _selectedConditions, currentCmsLevel: _currentCmsLevel }: CareTimelineProps) {
  return (
    <section className="mb-8">
      <div className="flex items-center gap-3 mb-2">
        <span className="text-brand"><Icon name="calendar" size={28} /></span>
        <div>
          <h2 className="text-[20px] font-bold text-ink">照顧歷程時間軸</h2>
          <p className="text-[13px] text-ink2">各階段照顧需求與費用預估</p>
        </div>
      </div>
      <p className="text-[14px] text-ink2 mb-4 leading-relaxed">
        分 3 段看：等級、要顧什麼、每月多少錢。
      </p>

      <div>
        {CARE_TIMELINE.map((stage, i) => {
          const numClass = stage.color.includes("emerald")
            ? "text-subsidy"
            : stage.color.includes("amber")
            ? "text-brand"
            : "text-outOfPocket";
          return (
            <div key={i} className="flex gap-4 py-5 border-b border-hairline">
              <span className={`text-[28px] font-bold leading-none shrink-0 w-8 ${numClass}`} aria-hidden="true">{i + 1}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div>
                    <div className="font-bold text-[17px] text-ink">{stage.stage}</div>
                    <div className="text-[13px] text-ink2">{stage.cmsRange} · 持續時間：{stage.duration}</div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-[12px] text-ink3 mb-0.5">月費估算</div>
                    <div className="font-bold text-[16px] text-ink tabular-nums">
                      {fmt(stage.monthlyCost.low)} ~ {fmt(stage.monthlyCost.high)}
                    </div>
                  </div>
                </div>
                <p className="text-[14px] text-ink2 leading-relaxed">
                  <span className="font-semibold text-ink">主要照顧需求：</span>
                  {stage.keyNeeds.join("、")}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <p className="text-[13px] text-ink2 leading-relaxed mt-4">
        <Icon name="bulb" size={14} className="inline-block mr-1 align-[-2px] text-brand" /> <strong className="text-ink">提醒：</strong>上面是估算，實際看地區、照顧類型和個人需求。回首頁試算，算你實際能領多少。
      </p>
    </section>
  );
}
