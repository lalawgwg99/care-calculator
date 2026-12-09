"use client";

import { useState } from "react";
import Icon, { type IconName } from "./Icon";

interface LegalItem {
  id: string;
  icon: IconName;
  title: string;
  subtitle: string;
  color: string;
  bgColor: string;
  steps: string[];
  checklist: string[];
  note: string;
}

const LEGAL_ITEMS: LegalItem[] = [
  {
    id: "guardianship",
    icon: "landmark",
    title: "監護宣告",
    subtitle: "長輩無法做決定時，向法院聲請",
    color: "text-indigo-700",
    bgColor: "bg-indigo-50 border-indigo-100",
    steps: [
      "向地方法院家事庭提出聲請（配偶、四親等內親屬均可聲請）",
      "法院指定鑑定醫院，由精神科醫師評估心智狀態",
      "法院裁定，通常 2~6 個月審理完畢",
      "裁定確定後，監護人可代理長輩進行法律行為",
    ],
    checklist: [
      "準備戶籍謄本（三個月內）",
      "備妥診斷書（內科或神經科）",
      "填寫聲請狀（法院有範本）",
      "繳納聲請費約 1,000 元",
      "參與法院詢問程序",
    ],
    note: "監護宣告後，監護人每年須向法院報告財產狀況，不可任意動用長輩財產。",
  },
  {
    id: "trust",
    icon: "shield",
    title: "安養信託",
    subtitle: "把錢交給銀行，按月付照顧費用",
    color: "text-emerald-700",
    bgColor: "bg-emerald-50 border-emerald-100",
    steps: [
      "選擇信託銀行（各大行庫均有長照信託服務）",
      "與銀行信託部門簽訂信託契約",
      "將指定財產（存款、不動產）移交信託管理",
      "銀行依契約按月撥款支付照顧費用",
    ],
    checklist: [
      "確認可信託財產項目與金額",
      "決定信託受益人（通常為本人）",
      "指定信託監察人（子女或律師）",
      "了解信託管理費（約每年 0.3~0.5%）",
      "和家人討論信託條件和之後怎麼改",
    ],
    note: "安養信託可搭配「意定監護」：長輩還有行為能力時先選好監護人，比等法院指定更有彈性。",
  },
  {
    id: "will",
    icon: "scroll",
    title: "遺囑規劃",
    subtitle: "先寫好財產怎麼分",
    color: "text-amber-700",
    bgColor: "bg-amber-50 border-amber-100",
    steps: [
      "確認遺囑形式：自書遺囑（本人手寫）或公證遺囑（至公證處辦理）",
      "列明財產清單與分配方式，注意特留分規定",
      "指定遺囑執行人（建議為律師或信任的家人）",
      "妥善保管並告知可信任的人遺囑存放地點",
    ],
    checklist: [
      "自書遺囑：全文親筆書寫、簽名、日期",
      "公證遺囑：攜帶身分證，至法院或民間公證人辦理",
      "確認不動產、金融資產均納入遺囑",
      "考慮是否指定安葬方式",
      "每 3~5 年或重大事件後重新確認內容",
    ],
    note: "子女有「特留分」保障（應繼分的 1/2），遺囑不可低於此比例，否則子女可主張扣還。",
  },
  {
    id: "assets",
    icon: "coins",
    title: "財產管理",
    subtitle: "先盤點不動產、存款、股票和保單",
    color: "text-rose-700",
    bgColor: "bg-rose-50 border-rose-100",
    steps: [
      "盤點長輩名下不動產（地政事務所查詢）、存款、股票等資產",
      "申請財產清查（向戶政事務所申請財產歸戶清單）",
      "和家人談好誰管錢、帳目怎麼公開",
      "必要時委任律師或信託機構協助管理",
    ],
    checklist: [
      "整理不動產權狀與租賃合約",
      "列出所有金融帳戶（銀行、郵局、證券）",
      "確認保險契約（受益人、保單內容）",
      "取得長輩同意後辦理財產代管或授權書",
      "保存所有文件於安全地點並備份",
    ],
    note: "長輩還有行為能力時，用「授權書」（特別授權或一般授權）處理就好，不必辦監護宣告。",
  },
];

interface LegalNavigatorProps {
  elderlyAssets?: number;
}

export default function LegalNavigator({ elderlyAssets: _elderlyAssets }: LegalNavigatorProps) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  const toggle = (id: string) => setOpenId((prev) => (prev === id ? null : id));
  const toggleCheck = (key: string) => setChecked((prev) => ({ ...prev, [key]: !prev[key] }));

  return (
    <section className="mb-0">
      <div className="flex items-center gap-3 mb-4">
        <span className="text-brand shrink-0"><Icon name="scale" size={28} /></span>
        <div>
          <h2 className="text-[20px] font-bold text-ink">法律事項引導</h2>
          <p className="text-[13px] text-ink2">點開看流程和準備清單</p>
        </div>
      </div>

      <div>
        {LEGAL_ITEMS.map((item) => {
          const isOpen = openId === item.id;
          const checkedCount = item.checklist.filter((_, i) => checked[`${item.id}-${i}`]).length;

          return (
            <div key={item.id} className="border-b border-hairline">
              {/* Header */}
              <button
                onClick={() => toggle(item.id)}
                aria-expanded={isOpen}
                className="w-full flex items-center justify-between gap-3 min-h-[64px] py-3 text-left"
              >
                <span className="flex items-center gap-3">
                  <span className="text-brand shrink-0"><Icon name={item.icon} size={26} /></span>
                  <span>
                    <span className="block font-bold text-[16px] text-ink">{item.title}</span>
                    <span className="block text-[13px] text-ink2">{item.subtitle}</span>
                  </span>
                </span>
                <span className="flex items-center gap-2 shrink-0">
                  {checkedCount > 0 && (
                    <span className="text-[13px] text-ink2 font-medium tabular-nums">
                      {checkedCount}/{item.checklist.length}
                    </span>
                  )}
                  <span className={`text-[16px] text-ink3 transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`} aria-hidden="true">▾</span>
                </span>
              </button>

              {/* Content */}
              {isOpen && (
                <div className="pb-5">
                  {/* Steps */}
                  <div className="mb-5">
                    <div className="text-[14px] font-semibold text-ink mb-2">辦理流程</div>
                    <ol>
                      {item.steps.map((step, i) => (
                        <li key={i} className="flex gap-3 py-2 border-b border-hairline last:border-b-0 text-[14px] text-ink leading-relaxed">
                          <span className="shrink-0 text-[16px] font-bold text-brand leading-snug" aria-hidden="true">
                            {i + 1}
                          </span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  {/* Checklist */}
                  <div className="mb-4">
                    <div className="text-[14px] font-semibold text-ink mb-1">準備清單</div>
                    <div>
                      {item.checklist.map((c, i) => {
                        const key = `${item.id}-${i}`;
                        return (
                          <label key={i} className="flex items-start gap-3 cursor-pointer min-h-[48px] py-2 border-b border-hairline last:border-b-0">
                            <input
                              type="checkbox"
                              checked={!!checked[key]}
                              onChange={() => toggleCheck(key)}
                              className="mt-0.5 accent-[#d97722] w-6 h-6 shrink-0"
                            />
                            <span className={`text-[14px] leading-relaxed ${checked[key] ? "line-through text-ink3" : "text-ink"}`}>
                              {c}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  {/* Note */}
                  <p className="text-[13px] text-ink2 leading-relaxed">
                    <strong className="text-ink">注意：</strong>{item.note}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
