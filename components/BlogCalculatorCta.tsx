"use client";

import Link from "next/link";
import Icon from "@/components/Icon";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

interface Props {
  slug: string;
  href: string;
  label: string;
  position: "top" | "bottom";
  // 自訂文案（不給就用長照試算預設文案，舊文章不受影響）
  heading?: string;
  body?: string;
}

// 文章頁到試算的入口：點擊送 cta_to_calculator 事件（帶來源頁與位置，不帶個資），
// 讓每日 GA 分析看得到哪篇文章真的把人帶進試算。
export default function BlogCalculatorCta({ slug, href, label, position, heading, body }: Props) {
  const track = () => {
    window.gtag?.("event", "cta_to_calculator", {
      source_page: slug,
      cta_position: position,
      destination: href,
    });
  };

  if (position === "top") {
    return (
      <div className="max-w-3xl mx-auto px-4 pt-5">
        <div className="bg-amber-50 rounded-[10px] px-5 py-4 sm:flex sm:items-center sm:gap-5">
          <p className="text-[15px] leading-relaxed text-apple-gray-800 sm:flex-1">
            {body ?? (
              <>
                <span className="font-bold">先算你家的數字。</span>
                輸入長輩的失能等級（CMS）和收入身分，約 30 秒算出政府補助多少、每月自己出多少。
              </>
            )}
          </p>
          <Link
            href={href}
            onClick={track}
            className="mt-3 sm:mt-0 inline-flex min-h-[52px] w-full sm:w-auto items-center justify-center gap-2 rounded-[10px] bg-apple-orange px-6 py-3 text-[16px] font-bold text-white transition-opacity hover:opacity-90"
          >
            <Icon name="calculator" size={20} />
            {label}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <section className="max-w-3xl mx-auto px-4">
      <div className="bg-amber-50 rounded-[10px] p-6 sm:p-8">
        <h2 className="text-[20px] font-bold text-apple-gray-900 mb-2">{heading ?? "算算你家的數字"}</h2>
        <p className="text-[15px] text-apple-gray-700 mb-5 leading-relaxed">
          {body ?? "輸入長輩的失能等級（CMS）和收入身分，約 30 秒算出政府補助多少、每月自己出多少。不用註冊。"}
        </p>
        <Link
          href={href}
          onClick={track}
          className="inline-flex min-h-[52px] w-full sm:w-auto items-center justify-center gap-2 rounded-[10px] bg-apple-orange px-8 py-3.5 text-[16px] font-bold text-white transition-opacity hover:opacity-90"
        >
          <Icon name="calculator" size={20} />
          {label}
        </Link>
      </div>
    </section>
  );
}
