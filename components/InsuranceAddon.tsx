"use client";

import Icon, { type IconName } from "@/components/Icon";
import { useState, useMemo } from "react";
import { CMS_CARE_QUOTAS, copayAmount } from "@/lib/policyData";

declare global {
  interface Window { gtag?: (...args: unknown[]) => void; }
}

// 保險合作方案：目前無。未來若有真實合作，在此補上實際連結後再渲染按鈕，
// 切勿先放佔位連結＋傭金聲明（虛假聲明會毀掉網站信任）。

function fmt(n: number) {
  return new Intl.NumberFormat("zh-TW", { style: "currency", currency: "TWD", maximumFractionDigits: 0 }).format(Math.round(n));
}

const CMS_TYPICAL_COSTS: Record<number, number> = {
  2: 12000, 3: 18000, 4: 25000, 5: 32000, 6: 42000, 7: 55000, 8: 70000,
};
// 自付比例（與本站試算一致）：一般戶 16%、中低收入戶 5%、低收入戶 0%
const SELF_PAY_RATE = { general: 0.16, "mid-low": 0.05, low: 0 } as const;

interface InsuranceAddonProps {
  monthlyOutOfPocket?: number;
  monthlyGovSubsidy?: number;
}

export default function InsuranceAddon({
  monthlyOutOfPocket: _monthlyOutOfPocket,
  monthlyGovSubsidy: _monthlyGovSubsidy,
}: InsuranceAddonProps) {
  const [cmsLevel, setCmsLevel] = useState(4);
  const [insurance, setInsurance] = useState(10000);
  const [incomeType, setIncomeType] = useState<"general" | "mid-low" | "low">("general");

  const selfPayRate = SELF_PAY_RATE[incomeType];
  const totalCost = CMS_TYPICAL_COSTS[cmsLevel] ?? 0;

  const quota = CMS_CARE_QUOTAS[cmsLevel as keyof typeof CMS_CARE_QUOTAS] ?? 0;
  // 部分負擔無條件捨去（給付辦法附表五備註）：補助 = 額度內金額 − floor(金額 × 自付比率)
  const govSubsidy = useMemo(() => {
    const covered = Math.min(totalCost, quota);
    return covered - copayAmount(covered, selfPayRate);
  }, [quota, selfPayRate, totalCost]);
  const quotaCopay = Math.max(0, Math.min(totalCost, quota) - govSubsidy);
  const overQuota = Math.max(0, totalCost - quota);

  const outOfPocket = totalCost - govSubsidy;
  const gap = Math.max(0, outOfPocket - insurance);
  const coverRate = Math.min(100, Math.round(((govSubsidy + insurance) / totalCost) * 100));
  // 結論只看缺口：有缺口就不說「充足」，避免自相矛盾
  const verdict = gap === 0 ? "ok" : gap <= 15000 ? "warn" : "bad";

  const bars = [
    { label: "政府補助（僅照顧服務）", value: govSubsidy, color: "bg-subsidy", textColor: "text-subsidy" },
    { label: "保險補充", value: insurance, color: "bg-apple-blue", textColor: "text-apple-blue" },
    { label: "自付缺口", value: gap, color: "bg-outOfPocket", textColor: "text-outOfPocket" },
  ];
  const maxBar = Math.max(...bars.map((b) => b.value), 1);

  return (
    <section className="mb-8">
      <div className="flex items-center gap-3 mb-6">
        <span className="text-brand"><Icon name="shield" size={28} /></span>
        <div>
          <h2 className="text-[20px] font-bold text-ink">保險補充計算</h2>
          <p className="text-[13px] text-ink2">選失能等級、收入身分和每月保險給付，算出還差多少自付缺口。</p>
        </div>
      </div>

      {/* CMS Level：大數字選列 */}
      <div className="mb-6">
        <p className="text-[15px] font-semibold text-ink mb-2">失能等級（CMS）</p>
        <div className="flex items-center justify-between" role="group" aria-label="CMS 等級">
          {[2, 3, 4, 5, 6, 7, 8].map((l) => (
            <button
              key={l}
              onClick={() => setCmsLevel(l)}
              aria-pressed={cmsLevel === l}
              aria-label={`CMS 第 ${l} 級`}
              className={`min-w-[44px] min-h-[52px] px-1 text-[26px] tabular-nums transition-colors ${
                cmsLevel === l ? "text-brand font-bold" : "text-ink3 hover:text-ink"
              }`}
            >
              {l}
            </button>
          ))}
        </div>
      </div>

      {/* Income：文字分頁 */}
      <div className="mb-6">
        <p className="text-[15px] font-semibold text-ink mb-1">收入身分</p>
        <div className="flex gap-6 border-b border-hairline" role="tablist" aria-label="收入身分">
          {(["general", "mid-low", "low"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setIncomeType(t)}
              role="tab"
              aria-selected={incomeType === t}
              className={`min-h-[48px] text-[15px] font-semibold border-b-2 -mb-px transition-colors ${
                incomeType === t ? "text-brand border-brand" : "text-ink2 border-transparent hover:text-ink"
              }`}
            >
              {t === "general" ? "一般戶" : t === "mid-low" ? "中低收入" : "低收入戶"}
            </button>
          ))}
        </div>
      </div>

      {/* Insurance amount slider */}
      <div className="mb-8">
        <div className="flex justify-between items-baseline mb-1">
          <label className="text-[15px] font-semibold text-ink" htmlFor="insurance-amount">每月保險給付</label>
          <span className="text-[18px] font-bold text-brand tabular-nums">{fmt(insurance)}</span>
        </div>
        <input
          id="insurance-amount"
          type="range"
          min={0}
          max={50000}
          step={1000}
          value={insurance}
          onChange={(e) => setInsurance(Number(e.target.value))}
          className="w-full accent-[#d97722] h-11"
        />
        <div className="flex justify-between text-[12px] text-ink3">
          <span>$0</span><span>$50,000</span>
        </div>
      </div>

      {/* Chart */}
      <div className="mb-8">
        <div className="text-[15px] font-semibold text-ink mb-3">每月費用結構（CMS {cmsLevel}）</div>
        <div className="space-y-4">
          {bars.map((bar) => (
            <div key={bar.label}>
              <div className="flex justify-between items-baseline text-[14px] mb-1">
                <span className={`font-medium ${bar.textColor}`}>{bar.label}</span>
                <span className="font-semibold text-ink tabular-nums">{fmt(bar.value)}</span>
              </div>
              <div className="h-[6px] bg-hairline overflow-hidden">
                <div
                  className={`h-full ${bar.color} transition-all duration-500`}
                  style={{ width: `${(bar.value / maxBar) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Breakdown: where the gap comes from */}
      <div className="mb-8">
        <div className="text-[15px] font-semibold text-ink mb-2">缺口怎麼來的</div>
        <div className="text-[14px] text-ink2">
          {[
            ["照顧服務額度", quota],
            ["額度內自付", quotaCopay],
            ["超過額度自付", overQuota],
            ["保險前自付", outOfPocket],
          ].map(([label, value]) => (
            <div key={label} className="flex justify-between items-baseline py-2 border-b border-hairline last:border-b-0">
              <span>{label}</span>
              <span className="font-semibold text-ink tabular-nums">{fmt(value as number)}</span>
            </div>
          ))}
        </div>
        <p className="text-[12px] text-ink3 leading-relaxed mt-2">
          政府補助只算照顧服務額度內的部分；每月費用超過額度的部分全額自付，再扣掉保險給付，剩下的才是自付缺口。
        </p>
      </div>

      {/* Summary */}
      <div className="py-5 border-y border-hairline mb-8">
        <div className="text-[14px] text-ink2 mb-1">保障覆蓋率</div>
        <div className="flex items-baseline gap-3">
          <span className={`text-[44px] leading-none font-bold tabular-nums ${verdict === "ok" ? "text-subsidy" : verdict === "warn" ? "text-brand" : "text-outOfPocket"}`}>
            {coverRate}%
          </span>
          <span className="text-[15px] text-ink2">
            {verdict === "ok" ? <span className="inline-flex items-center gap-1.5"><Icon name="check" size={16} />保障充足</span> : verdict === "warn" ? "尚有缺口" : "缺口偏大"}
          </span>
        </div>
      </div>

      {/* ====== 保險缺口指引（中立資訊：本站目前沒有保險合作方案） ====== */}
      {gap > 0 && (
        <div>
          <p className="text-[17px] font-bold text-ink mb-1">
            填補缺口：你還差 <span className="text-brand">{fmt(gap)} / 月</span>
          </p>
          <p className="text-[14px] text-ink2 leading-relaxed mb-4">
            先分清兩種保單，再去問業務員：
          </p>

          <div className="mb-5">
            <div className="py-3 border-b border-hairline">
              <p className="text-[15px] font-semibold text-ink mb-0.5">長照險</p>
              <p className="text-[14px] text-ink2 leading-relaxed">
                要符合保單條款的「長期照顧狀態」才理賠，多為分期給付。
              </p>
            </div>
            <div className="py-3 border-b border-hairline">
              <p className="text-[15px] font-semibold text-ink mb-0.5">失能險</p>
              <p className="text-[14px] text-ink2 leading-relaxed">
                按失能等級表理賠；舊式終身型多已停售，現售多為一年期附約。
              </p>
            </div>
          </div>

          <p className="text-[15px] font-semibold text-ink mb-2">問業務員的 3 個問題</p>
          <ol className="text-[14px] text-ink2 leading-relaxed list-decimal list-inside space-y-1.5 mb-4">
            <li>理賠看的是「失能等級」還是「長照狀態」？認定標準是什麼？</li>
            <li>理賠金一次給還是分期給？金額跟我每月 {fmt(gap)} 的缺口對得上嗎？</li>
            <li>保費固定還是會漲？要繳到幾歲？</li>
          </ol>

          <a
            href="https://www.ib.gov.tw/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center min-h-[44px] text-[15px] font-semibold text-brand hover:underline underline-offset-4"
          >
            金管會保險局 →
          </a>
          <p className="text-[12px] text-ink3 leading-relaxed mt-2">
            本站目前沒有保險合作方案，以上為中立資訊整理，實際商品以各保險公司條款為準。
          </p>
        </div>
      )}
    </section>
  );
}
