"use client";

import { useEffect, useRef, useState } from "react";
import Icon, { type IconName } from "./Icon";
import { copayAmount } from "@/lib/policyData";

export interface CareServiceItem {
  id: string;
  code: string;
  name: string;
  cost: number;
}

interface ServiceCategory {
  label: string;
  icon: IconName;
  items: CareServiceItem[];
}

interface ServicePreset {
  id: string;
  name: string;
  icon: string;
  description: string;
  targetBudget: number;
  suggestedConsumables: number;
  quantities: Record<string, number>;
}

const SERVICE_CATEGORIES: ServiceCategory[] = [
  {
    label: "居家照顧服務",
    icon: "home",
    items: [
      { id: "h1", code: "BA05", name: "基本日常照顧（洗澡、換衣、餵食）", cost: 500 },
      { id: "h2", code: "BA07", name: "陪同外出或就醫", cost: 680 },
      { id: "h3", code: "BA08", name: "家事服務（整理生活環境）", cost: 380 },
      { id: "h4", code: "BA11", name: "協助沐浴（到宅沐浴車）", cost: 325 },
      { id: "h5", code: "BA17", name: "餐食照顧（代購或備餐）", cost: 310 },
      { id: "h6", code: "BA12", name: "翻身拍背及肢體關節活動", cost: 195 },
    ],
  },
  {
    label: "專業服務",
    icon: "stethoscope",
    items: [
      { id: "p1", code: "BD01", name: "護理師到宅評估指導", cost: 1250 },
      { id: "p2", code: "BD04", name: "物理 / 職能治療師到宅復健", cost: 1125 },
      { id: "p3", code: "BD07", name: "營養師到宅飲食指導", cost: 1000 },
      { id: "p4", code: "BD09", name: "藥師到宅用藥指導", cost: 800 },
      { id: "p5", code: "BD11", name: "心理師到宅心理諮商", cost: 1500 },
    ],
  },
  {
    label: "社區式服務",
    icon: "building",
    items: [
      { id: "c1", code: "CA01", name: "日間照顧中心（全日）", cost: 1200 },
      { id: "c2", code: "CA02", name: "日間照顧中心（半日）", cost: 700 },
      { id: "c3", code: "CB01", name: "社區巷弄長照站課程", cost: 350 },
      { id: "c4", code: "CC01", name: "小規模多機能服務（整合包）", cost: 950 },
    ],
  },
];

const ALL_SERVICES = SERVICE_CATEGORIES.flatMap(c => c.items);
const SERVICE_PRESETS: ServicePreset[] = [
  {
    id: "balanced-home",
    name: "居家均衡包",
    icon: "A",
    description: "居家照顧為主，加少量復健",
    targetBudget: 18000,
    suggestedConsumables: 3500,
    quantities: {
      h1: 12,
      h2: 4,
      h3: 4,
      h5: 8,
      p2: 2,
    },
  },
  {
    id: "daycare-family",
    name: "日照減壓包",
    icon: "B",
    description: "白天送日照，家屬白天不用顧",
    targetBudget: 22000,
    suggestedConsumables: 3000,
    quantities: {
      c1: 12,
      h2: 4,
      p1: 1,
      h6: 8,
    },
  },
  {
    id: "intensive-support",
    name: "高密度支援包",
    icon: "C",
    description: "居家照顧次數多，加護理、復健",
    targetBudget: 28000,
    suggestedConsumables: 5000,
    quantities: {
      h1: 20,
      h2: 6,
      h4: 8,
      p1: 2,
      p2: 4,
      h6: 12,
    },
  },
];

export interface ServiceCartProps {
  totalSubsidyMonthly: number;
  baseCopayRate: number;
  onCartChange?: (info: { monthlyOutOfPocket: number; hasSelection: boolean }) => void;
}

export default function ServiceCart({ totalSubsidyMonthly, baseCopayRate, onCartChange }: ServiceCartProps) {
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [consumablesMonthly, setConsumablesMonthly] = useState(3000);
  const [expandedCategory, setExpandedCategory] = useState<number>(0);
  const [targetMonthlyBudget, setTargetMonthlyBudget] = useState(20000);
  const [activePresetId, setActivePresetId] = useState<string | null>(null);

  const updateQuantity = (id: string, delta: number) => {
    setQuantities((prev) => {
      const current = prev[id] || 0;
      const next = Math.max(0, current + delta);
      if (next === 0) {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      }
      return { ...prev, [id]: next };
    });
  };

  const totalServiceCost = ALL_SERVICES.reduce((sum, item) => {
    return sum + (quantities[item.id] || 0) * item.cost;
  }, 0);

  const coveredBySubsidy = Math.min(totalServiceCost, totalSubsidyMonthly);
  const exceedingCost = Math.max(0, totalServiceCost - totalSubsidyMonthly);
  // 部分負擔無條件捨去（給付辦法附表五備註）
  const requiredCopayForCovered = copayAmount(coveredBySubsidy, baseCopayRate);
  const finalOutOfPocket = requiredCopayForCovered + exceedingCost + consumablesMonthly;
  const subsidyUsagePercent = totalSubsidyMonthly > 0
    ? Math.min(100, Math.round((totalServiceCost / totalSubsidyMonthly) * 100))
    : 0;

  const selectedCount = Object.values(quantities).reduce((a, b) => a + b, 0);

  // 把購物車算出的月自付回報給父層（5 年報表要用購物車的數字，不是試算初值）
  const cartChangeRef = useRef(onCartChange);
  cartChangeRef.current = onCartChange;
  useEffect(() => {
    cartChangeRef.current?.({
      monthlyOutOfPocket: Math.round(finalOutOfPocket),
      hasSelection: selectedCount > 0,
    });
  }, [finalOutOfPocket, selectedCount]);
  const selectedItems = ALL_SERVICES
    .filter((item) => (quantities[item.id] || 0) > 0)
    .map((item) => ({
      ...item,
      quantity: quantities[item.id],
      total: item.cost * quantities[item.id],
    }))
    .sort((a, b) => b.total - a.total);
  const overBudgetAmount = Math.max(0, finalOutOfPocket - targetMonthlyBudget);
  const topReductionSuggestions = selectedItems.slice(0, 3);

  const formatMoney = (amount: number) => {
    return new Intl.NumberFormat("zh-TW", {
      style: "currency",
      currency: "TWD",
      minimumFractionDigits: 0,
    }).format(Math.round(amount));
  };

  const applyPreset = (preset: ServicePreset) => {
    setQuantities(preset.quantities);
    setConsumablesMonthly(preset.suggestedConsumables);
    setTargetMonthlyBudget(preset.targetBudget);
    setActivePresetId(preset.id);
  };

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-[22px] font-semibold tracking-tight text-ink mb-1 flex items-center gap-2">
          <Icon name="cart" size={24} /> 長照服務購物車
        </h2>
        <p className="text-[15px] text-ink2 mb-5">
          選服務、調每月次數，即時算自付額。
        </p>
        <div>
          <div className="flex items-baseline justify-between gap-4 min-h-[52px] border-b border-hairline">
            <span className="text-[15px] text-ink">每月自付（服務自付＋耗材）</span>
            <span className="text-[28px] font-bold text-outOfPocket tabular-nums">{formatMoney(finalOutOfPocket)}</span>
          </div>
          <div className="flex items-baseline justify-between gap-4 min-h-[48px]">
            <span className="text-[15px] text-ink">剩餘政府額度</span>
            <span className={`text-[18px] font-semibold tabular-nums ${totalSubsidyMonthly - coveredBySubsidy > 0 ? "text-subsidy" : "text-outOfPocket"}`}>
              {formatMoney(Math.max(0, totalSubsidyMonthly - coveredBySubsidy))}
            </span>
          </div>
        </div>
      </div>

      {/* 額度使用進度條 */}
      <div className="mb-8">
        <div className="flex items-center justify-between text-[13px] mb-1.5">
          <span className="text-ink2">已使用額度 {subsidyUsagePercent}%</span>
          <span className="text-ink2 tabular-nums">
            {formatMoney(totalServiceCost)} / {formatMoney(totalSubsidyMonthly)}
          </span>
        </div>
        <div className="h-[3px] bg-hairline overflow-hidden">
          <div
            className={`h-full transition-all duration-500 ${
              subsidyUsagePercent > 100 ? "bg-outOfPocket" : subsidyUsagePercent > 80 ? "bg-brand" : "bg-subsidy"
            }`}
            style={{ width: `${Math.min(100, subsidyUsagePercent)}%` }}
          />
        </div>
        {subsidyUsagePercent > 100 && (
          <p className="text-[13px] text-outOfPocket mt-2">
            <Icon name="alert" size={14} className="inline-block mr-1 align-[-2px]" /> 已超出額度 {formatMoney(exceedingCost)}，超出部分需全額自付
          </p>
        )}
      </div>

      {/* Budget Console */}
      <div className="mb-8">
        <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 mb-2">
          <div>
            <h3 className="text-[18px] font-bold text-ink">預算控制台</h3>
            <p className="text-[13px] text-ink2">設定每月預算上限，超支直接顯示超多少。</p>
          </div>
          <p className={`text-[15px] font-bold ${overBudgetAmount > 0 ? "text-outOfPocket" : "text-subsidy"}`}>
            {overBudgetAmount > 0
              ? `超支 ${formatMoney(overBudgetAmount)}`
              : `低於預算 ${formatMoney(targetMonthlyBudget - finalOutOfPocket)}`}
          </p>
        </div>
        <div className="flex items-center gap-4">
          <input
            type="range"
            aria-label="每月預算"
            min={8000}
            max={50000}
            step={500}
            value={targetMonthlyBudget}
            onChange={(e) => setTargetMonthlyBudget(Number(e.target.value))}
            className="flex-1 accent-[#d97722] h-11"
          />
          <div className="w-28 text-right text-[18px] font-bold text-ink tabular-nums">
            {formatMoney(targetMonthlyBudget)}
          </div>
        </div>
      </div>

      {/* Recommended Presets */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-[18px] font-bold text-ink">建議服務組合</h3>
          <button
            onClick={() => {
              setQuantities({});
              setActivePresetId(null);
            }}
            className="inline-flex items-center min-h-[44px] text-[14px] font-medium text-ink2 hover:text-ink transition-colors"
          >
            清空重選
          </button>
        </div>
        <div>
          {SERVICE_PRESETS.map((preset) => {
            const presetServiceCost = Object.entries(preset.quantities).reduce((sum, [id, qty]) => {
              const item = ALL_SERVICES.find((s) => s.id === id);
              return sum + (item ? item.cost * qty : 0);
            }, 0);
            const presetOverQuota = presetServiceCost > totalSubsidyMonthly;
            const isActive = activePresetId === preset.id;
            return (
            <button
              key={preset.id}
              onClick={() => applyPreset(preset)}
              aria-pressed={isActive}
              className={`w-full flex items-start gap-3 min-h-[68px] py-3 border-b border-hairline text-left ${isActive ? "bg-blockwarm" : ""}`}
            >
              <span
                className={`shrink-0 mt-1 w-6 h-6 rounded-full border-2 flex items-center justify-center ${isActive ? "border-brand" : "border-fieldborder"}`}
                aria-hidden="true"
              >
                {isActive && <span className="w-3 h-3 rounded-full bg-brand" />}
              </span>
              <span className="flex-1 min-w-0">
                <span className={`block text-[16px] ${isActive ? "font-bold text-brand" : "font-semibold text-ink"}`}>
                  方案 {preset.icon} · {preset.name}
                </span>
                <span className="block text-[13px] text-ink2 leading-relaxed">{preset.description}</span>
                <span className="block text-[12px] text-ink3 mt-0.5">建議月預算上限 {formatMoney(preset.targetBudget)}（含耗材與自付）</span>
                {presetOverQuota && (
                  <span className="block text-[12px] text-outOfPocket mt-0.5">超出政府額度 {formatMoney(totalSubsidyMonthly)}，超額全額自付</span>
                )}
              </span>
              <span className="shrink-0 text-[14px] font-semibold text-ink tabular-nums">約 {formatMoney(presetServiceCost)}/月</span>
            </button>
            );
          })}
        </div>
      </div>

      {/* Service Categories */}
      <div className="mb-8">
        {SERVICE_CATEGORIES.map((category, catIdx) => {
          const isExpanded = expandedCategory === catIdx;
          const categoryItemCount = category.items.reduce(
            (sum, item) => sum + (quantities[item.id] || 0),
            0
          );
          return (
            <div key={catIdx} className="border-t border-hairline">
              <button
                onClick={() => setExpandedCategory(isExpanded ? -1 : catIdx)}
                aria-expanded={isExpanded}
                className="w-full flex items-center justify-between min-h-[56px]"
              >
                <span className="flex items-center gap-2">
                  <span className="text-ink2"><Icon name={category.icon} size={20} /></span>
                  <span className="text-[17px] font-bold text-ink">{category.label}</span>
                  {categoryItemCount > 0 && (
                    <span className="text-[13px] font-bold text-brand">{categoryItemCount} 次</span>
                  )}
                </span>
                <span className={`text-ink3 text-[18px] transition-transform duration-300 ${isExpanded ? "rotate-180" : ""}`} aria-hidden="true">
                  ▾
                </span>
              </button>

              <div className={`overflow-hidden transition-all duration-300 ${isExpanded ? "max-h-[1200px] opacity-100" : "max-h-0 opacity-0"}`}>
                <div>
                  {category.items.map((service) => (
                    <div key={service.id} className="flex items-center justify-between gap-3 min-h-[64px] py-2 border-b border-hairline">
                      <div className="flex-1 min-w-0">
                        <div className="text-[15px] font-semibold text-ink leading-snug">
                          <span className="text-[12px] font-mono text-ink3 mr-2">{service.code}</span>
                          {service.name}
                        </div>
                        <div className="text-[13px] text-ink2 tabular-nums">{formatMoney(service.cost)} / 次</div>
                      </div>
                      <div className="flex items-center shrink-0">
                        <button onClick={() => updateQuantity(service.id, -1)} disabled={!quantities[service.id]} aria-label={`減少 ${service.name}`}
                          className="w-11 h-11 flex items-center justify-center text-[22px] text-brand disabled:text-ink3 transition-colors">−</button>
                        <div className="w-7 text-center text-[17px] font-semibold text-ink tabular-nums">{quantities[service.id] || 0}</div>
                        <button onClick={() => updateQuantity(service.id, 1)} aria-label={`增加 ${service.name}`}
                          className="w-11 h-11 flex items-center justify-center text-[22px] text-brand transition-colors">+</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ====== Daily Consumables Slider ====== */}
      <div className="bg-blockamber -mx-4 px-4 py-7 mb-8">
        <div className="flex items-center gap-3 mb-1">
          <span className="text-brand"><Icon name="bottle" size={24} /></span>
          <h4 className="text-[18px] font-bold text-ink">日常耗材估算</h4>
        </div>
        <p className="text-[14px] text-ink2 mb-4">
          尿布、護墊、管灌牛奶、傷口敷料等耗材費用<strong className="text-ink">不在政府補助範圍內</strong>，需全額自費。
        </p>
        <div className="flex items-center gap-4">
          <input
            type="range"
            aria-label="每月耗材費用"
            min={0}
            max={8000}
            step={500}
            value={consumablesMonthly}
            onChange={(e) => setConsumablesMonthly(Number(e.target.value))}
            className="flex-1 accent-[#d97722] h-11"
          />
          <div className="w-24 text-right text-[18px] font-bold text-brand tabular-nums">
            {formatMoney(consumablesMonthly)}
          </div>
        </div>
        <div className="flex justify-between text-[12px] text-ink3">
          <span>$0（無需要）</span>
          <span>$8,000（重度需求）</span>
        </div>
        <p className="text-[13px] text-ink2 mt-3"><Icon name="bulb" size={14} className="inline-block mr-1 align-[-2px]" /> 一般家庭耗材費約 $3,000～$6,000/月</p>
      </div>

      {/* Summary */}
      <div>
        {overBudgetAmount > 0 && topReductionSuggestions.length > 0 && (
          <div className="mb-8">
            <h4 className="text-[16px] font-bold text-outOfPocket mb-2">超支調整建議</h4>
            <div>
              {topReductionSuggestions.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-3 min-h-[56px] border-b border-hairline">
                  <div>
                    <div className="text-[14px] font-semibold text-ink">{item.name}</div>
                    <div className="text-[12px] text-ink2">
                      減少 1 次可少 {formatMoney(item.cost)}（目前 {item.quantity} 次）
                    </div>
                  </div>
                  <button
                    onClick={() => updateQuantity(item.id, -1)}
                    className="shrink-0 inline-flex items-center min-h-[44px] px-3 text-[14px] font-semibold text-outOfPocket hover:underline underline-offset-4"
                  >
                    減 1 次
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        <div>
          <div className="flex items-baseline justify-between gap-4 min-h-[48px] border-b border-hairline">
            <span className="text-[15px] text-ink2">
              長照服務自付（共 {selectedCount} 次，自付 {Math.round(baseCopayRate * 100)}%）
            </span>
            <span className="text-[16px] text-ink tabular-nums">{formatMoney(requiredCopayForCovered)}</span>
          </div>
          {exceedingCost > 0 && (
            <div className="flex items-baseline justify-between gap-4 min-h-[48px] border-b border-hairline">
              <span className="text-[15px] text-outOfPocket">超出額度（全額自費）</span>
              <span className="text-[16px] text-outOfPocket tabular-nums">{formatMoney(exceedingCost)}</span>
            </div>
          )}
          <div className="flex items-baseline justify-between gap-4 min-h-[48px] border-b border-hairline">
            <span className="text-[15px] text-ink2">日常耗材（全額自費）</span>
            <span className="text-[16px] text-ink tabular-nums">{formatMoney(consumablesMonthly)}</span>
          </div>
        </div>
        <div className="flex items-baseline justify-between gap-4 pt-4">
          <span className="text-[17px] font-semibold text-ink">每月實際自掏腰包</span>
          <span className="text-[32px] font-bold text-outOfPocket tabular-nums">
            {formatMoney(finalOutOfPocket)}
          </span>
        </div>
        <p className="text-[12px] text-ink3 mt-2">
          僅供估算，實際費用依各縣市服務單位核定。
        </p>
      </div>
    </div>
  );
}
