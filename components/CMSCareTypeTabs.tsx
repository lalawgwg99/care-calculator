"use client";

import { useState } from "react";
import { CMSCareTypeBody } from "@/components/CMSCareTypePage";
import { CARE_TYPES, CARE_TYPE_INFO, type CareType, type CMSLevel } from "@/constants/pseoData";

/**
 * CMS 分級頁的照顧方式頁內切換（2026-12-10 瘦身：/cmsN/<type> 子路由已刪，
 * 4 種照顧方式併入 cmsN 主頁）。
 * 四種內容一次渲染、切換顯示（hidden），搜尋引擎與無 JS 皆可讀到數字；
 * chips 列 sticky 置頂、觸控 ≥44px，符合手機鐵律第 1、3 條。
 */
export default function CMSCareTypeTabs({ level }: { level: CMSLevel }) {
  const [active, setActive] = useState<CareType>("home-care");

  return (
    <div>
      <div
        className="sticky top-0 z-20 -mx-4 px-4 py-3 bg-apple-gray-50/95 backdrop-blur-sm"
        role="tablist"
        aria-label="照顧方式"
      >
        <div className="flex gap-2 max-w-4xl lg:max-w-6xl mx-auto">
          {CARE_TYPES.map((type) => {
            const info = CARE_TYPE_INFO[type];
            const selected = active === type;
            return (
              <button
                key={type}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActive(type)}
                className={`flex-1 min-w-0 min-h-[44px] px-1 rounded-full text-[14px] sm:text-[15px] whitespace-nowrap font-semibold transition-colors ${
                  selected
                    ? "bg-apple-orange text-white"
                    : "bg-white text-apple-gray-700 border border-apple-gray-200"
                }`}
              >
                {info.name}
              </button>
            );
          })}
        </div>
      </div>
      {CARE_TYPES.map((type) => (
        <div
          key={type}
          role="tabpanel"
          hidden={active !== type}
          className="scroll-mt-20"
        >
          <CMSCareTypeBody level={level} careType={type} />
        </div>
      ))}
    </div>
  );
}
