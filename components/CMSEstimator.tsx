"use client";

import { useState } from "react";
import { type CMSLevel } from "@/lib/careLogic";
import Icon from "./Icon";

interface Question {
  id: string;
  title: string;
  options: {
    label: string;
    description?: string;
    points: number; // Higher points = higher assistance needed
  }[];
}

const QUESTIONS: Question[] = [
  {
    id: "eat",
    title: "1. 進食能力",
    options: [
      { label: "完全獨立", description: "自己用筷子或湯匙吃飯，不用幫忙", points: 0 },
      { label: "需要協助", description: "需別人幫忙夾菜、切碎或餵食", points: 3 },
      { label: "管灌進食", description: "使用鼻胃管或胃造口進食", points: 5 },
    ],
  },
  {
    id: "move",
    title: "2. 移位與行走",
    options: [
      { label: "自由走動", description: "自己走得很好，或自己推輪椅", points: 0 },
      { label: "需要攙扶", description: "需要別人攙扶或使用助行器", points: 3 },
      { label: "完全臥床", description: "無法下床，需要別人抱上抱下", points: 5 },
    ],
  },
  {
    id: "toilet",
    title: "3. 如廁與洗澡",
    options: [
      { label: "完全自理", description: "自己去廁所、自己洗澡", points: 0 },
      { label: "部分協助", description: "需幫忙脫衣褲、清潔或準備洗澡水", points: 3 },
      { label: "完全依賴", description: "包尿布、洗澡需要別人全身擦洗", points: 5 },
    ],
  },
  {
    id: "cognition",
    title: "4. 意識與情緒",
    options: [
      { label: "意識清楚", description: "對答如流，沒有情緒失控", points: 0 },
      { label: "偶爾混亂", description: "有時會忘記事情，或輕微妄想", points: 3 },
      { label: "嚴重失智", description: "認不得家人、日夜顛倒或有攻擊行為", points: 5 },
    ],
  },
];

interface CMSEstimatorProps {
  onComplete: (estimatedCMS: CMSLevel) => void;
  onCancel: () => void;
}

export default function CMSEstimator({ onComplete, onCancel }: CMSEstimatorProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  // 防連點：作答後短暫鎖定，避免誤觸一次跳過多題（2026-10-19 週稽核）
  const [answering, setAnswering] = useState(false);

  const handleSelect = (points: number) => {
    if (answering) return;
    setAnswering(true);
    const newAnswers = [...answers, points];
    if (currentStep < QUESTIONS.length - 1) {
      setAnswers(newAnswers);
      setCurrentStep(currentStep + 1);
    } else {
      // Calculate final score
      const totalScore = newAnswers.reduce((a, b) => a + b, 0);
      let estimatedCMS: CMSLevel = 1;
      
      // Rough estimation logic based on ADL/IADL points
      if (totalScore === 0) estimatedCMS = 1;      // No issues
      else if (totalScore <= 4) estimatedCMS = 2; // Mild issues
      else if (totalScore <= 8) estimatedCMS = 4; // Moderate
      else if (totalScore <= 14) estimatedCMS = 6; // Severe
      else estimatedCMS = 8;                      // Profound/Bedridden

      onComplete(estimatedCMS);
    }
    // 下一題渲染後解除鎖定（最後一題直接完成，不需解鎖）
    if (currentStep < QUESTIONS.length - 1) {
      setTimeout(() => setAnswering(false), 350);
    }
  };

  const currentQ = QUESTIONS[currentStep];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="失能等級評估">
      <div className="w-full max-w-[500px] bg-field rounded-[16px] overflow-hidden pb-6">
        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-4 border-b border-hairline">
          <div className="text-[14px] font-semibold text-ink2">
            失能等級評估（{currentStep + 1}/{QUESTIONS.length}）
          </div>
          <button
            onClick={onCancel}
            className="w-11 h-11 flex items-center justify-center text-ink2 hover:text-ink transition-colors"
            aria-label="關閉"
          >
            <Icon name="x" size={20} />
          </button>
        </div>
        <div className="h-[3px] bg-hairline">
          <div className="h-full bg-brand transition-all duration-300" style={{ width: `${((currentStep + 1) / QUESTIONS.length) * 100}%` }} />
        </div>

        {/* Question Area */}
        <div className="px-6 pt-6">
          <h3 className="text-[26px] font-bold text-ink mb-4 tracking-tight">
            {currentQ.title}
          </h3>

          <div role="group" aria-label={currentQ.title}>
            {currentQ.options.map((option, idx) => (
              <button
                key={idx}
                onClick={() => handleSelect(option.points)}
                disabled={answering}
                className={`w-full flex items-center gap-3 min-h-[64px] py-3 border-b border-hairline text-left transition-colors ${answering ? "opacity-50" : "active:bg-blockwarm"}`}
              >
                <span className="flex-1 min-w-0">
                  <span className="block text-[17px] font-semibold text-ink">
                    {option.label}
                  </span>
                  {option.description && (
                    <span className="block text-[13px] text-ink2 leading-relaxed">
                      {option.description}
                    </span>
                  )}
                </span>
                <span className="shrink-0 w-6 h-6 rounded-full border-2 border-fieldborder" aria-hidden="true" />
              </button>
            ))}
          </div>
          <p className="text-[12px] text-ink3 mt-4">這是粗估，實際等級以照管中心評估為準。</p>
        </div>
      </div>
    </div>
  );
}
