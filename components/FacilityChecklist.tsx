"use client";

import Icon, { type IconName } from "@/components/Icon";
import { useState } from "react";
import { FACILITY_CHECKLIST } from "@/constants/conditionData";
import type { ConditionId } from "@/lib/conditionProfiles";

interface FacilityChecklistProps {
  selectedConditions?: ConditionId[];
}

export default function FacilityChecklist({ selectedConditions: _selectedConditions }: FacilityChecklistProps) {
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  const toggleItem = (key: string) => setChecked((prev) => ({ ...prev, [key]: !prev[key] }));

  const totalItems = FACILITY_CHECKLIST.reduce((sum, cat) => sum + cat.items.length, 0);
  const checkedCount = Object.values(checked).filter(Boolean).length;
  const score = Math.round((checkedCount / totalItems) * 100);

  const scoreInfo =
    score >= 80
      ? { label: "優良機構", color: "text-subsidy", bar: "bg-subsidy" }
      : score >= 60
      ? { label: "基本合格", color: "text-brand", bar: "bg-brand" }
      : score >= 40
      ? { label: "需再評估", color: "text-brand", bar: "bg-brand" }
      : { label: "建議謹慎", color: "text-outOfPocket", bar: "bg-outOfPocket" };

  return (
    <section className="mb-10">
      <div className="flex items-start justify-between gap-4 mb-2">
        <div className="flex items-center gap-3">
          <span className="text-brand"><Icon name="clipboard" size={28} /></span>
          <div>
            <h2 className="text-[20px] font-bold text-ink">機構評估清單</h2>
            <p className="text-[13px] text-ink2">參觀機構時逐項確認</p>
          </div>
        </div>
        {checkedCount > 0 && (
          <div className="text-right shrink-0">
            <div className="text-[32px] font-bold text-ink leading-none tabular-nums">{score}%</div>
            <div className={`text-[13px] font-semibold ${scoreInfo.color}`}>{scoreInfo.label}</div>
          </div>
        )}
      </div>

      {/* Score bar */}
      {checkedCount > 0 && (
        <div className="mb-4">
          <div className="h-[3px] bg-hairline overflow-hidden">
            <div
              className={`h-full transition-all duration-500 ${scoreInfo.bar}`}
              style={{ width: `${score}%` }}
            />
          </div>
          <div className="text-[12px] text-ink3 mt-1">{checkedCount} / {totalItems} 項已確認</div>
        </div>
      )}

      <div>
        {FACILITY_CHECKLIST.map((cat) => {
          const catChecked = cat.items.filter((_, i) => checked[`${cat.category}-${i}`]).length;
          return (
            <div key={cat.category} className="py-4 border-t border-hairline">
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-[16px] text-ink flex items-center gap-2">
                  <span aria-hidden="true">{cat.icon}</span>
                  {cat.category}
                </span>
                <span className="text-[13px] text-ink3 tabular-nums">{catChecked}/{cat.items.length}</span>
              </div>
              <div>
                {cat.items.map((item, i) => {
                  const key = `${cat.category}-${i}`;
                  return (
                    <label key={i} className="flex items-start gap-3 cursor-pointer min-h-[48px] py-2 border-b border-hairline last:border-b-0">
                      <input
                        type="checkbox"
                        checked={!!checked[key]}
                        onChange={() => toggleItem(key)}
                        className="mt-0.5 accent-[#d97722] w-6 h-6 shrink-0"
                      />
                      <span className={`text-[14px] leading-relaxed ${
                        checked[key] ? "line-through text-ink3" : "text-ink"
                      }`}>
                        {item}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          );
        })}

        {/* Result */}
        {checkedCount > 0 && (
          <div className="py-4 border-t border-hairline">
            <div className={`font-bold text-[16px] ${scoreInfo.color} mb-1`}>
              評估結果：{scoreInfo.label}（{score}%）
            </div>
            <p className="text-[14px] text-ink2 leading-relaxed">
              {score >= 80
                ? "這間機構在各項指標表現良好，可以進一步了解費用與入住條件。"
                : score >= 60
                ? "整體尚可，但建議針對未勾選項目進一步追問，確認是否符合長輩需求。"
                : score >= 40
                ? "有幾個重要面向需要確認，建議多參觀幾間機構再做比較。"
                : "目前勾選項目較少，建議多詢問未確認的項目，不要操之過急。"}
            </p>
          </div>
        )}

        <p className="text-[12px] text-ink3 mt-4">
          此清單僅供參考，建議親自參觀並與家人討論後再做決定
        </p>
      </div>
    </section>
  );
}
