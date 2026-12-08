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
    <section className="mb-0">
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
              下一步
            </div>
            <p className="text-[14px] text-ink2 leading-relaxed">
              {score >= 80
                ? "大多過關。下一步問清費用和入住條件。"
                : score >= 60
                ? "大致過關。沒勾到的逐項問清，合不合長輩需求再決定。"
                : score >= 40
                ? "還缺幾項沒確認。多看幾間，比較完再選。"
                : "確認的還太少。沒勾到的先問清，先別定這間。"}
            </p>
          </div>
        )}

        <p className="text-[12px] text-ink3 mt-4">
          清單幫你記，決定前親自看過、和家人談過。
        </p>
      </div>
    </section>
  );
}
