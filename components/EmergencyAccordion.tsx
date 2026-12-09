"use client";

import Icon, { type IconName } from "@/components/Icon";
import { useState } from "react";

export default function EmergencyAccordion() {
  const [open, setOpen] = useState(false);

  return (
    <div className="max-w-3xl lg:max-w-4xl mx-auto px-4 py-2">
      <button
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="w-full flex items-center justify-between min-h-[60px] border-y border-hairline text-left"
        style={{ WebkitTapHighlightColor: "transparent" }}
      >
        <span className="flex items-center gap-3">
          <span className="text-outOfPocket"><Icon name="alert" size={22} /></span>
          <span className="text-[17px] font-semibold text-outOfPocket">
            剛發生緊急狀況？不知道先做什麼？
          </span>
        </span>
        <span
          className={`text-[22px] text-ink3 shrink-0 transition-transform duration-300 ${open ? "rotate-45" : ""}`}
          aria-hidden="true"
        >
          +
        </span>
      </button>

      <div
        className={`overflow-hidden transition-all duration-300 ease-in-out ${
          open ? "max-h-[900px] opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <div className="bg-[rgba(196,73,59,0.06)] -mx-4 px-4 py-5">
          <div className="max-w-3xl mx-auto">
            <p className="text-[14px] text-ink2 mb-3 leading-relaxed">
              骨折、中風、重病出院，先做這 4 步安排照顧。
            </p>
            <div>
              {[
                {
                  num: "1",
                  title: "立刻打長照專線",
                  desc: "說「需要緊急評估」，會優先到府，不要等一般預約。",
                  cta: "打 1966（前 5 分鐘免費）", ctaIcon: "phone" as IconName,
                  href: "tel:1966",
                  ctaClass: "bg-outOfPocket",
                },
                {
                  num: "2",
                  title: "請醫院社工協助出院銜接",
                  desc: "住院中請護理站找醫務社工師，說要「出院準備銜接長照服務」。",
                  cta: null,
                  ctaIcon: null,
                  href: null,
                  ctaClass: "",
                },
                {
                  num: "3",
                  title: "申請緊急喘息服務",
                  desc: "長輩已有長照資格，立即洽個管師（A 單位）或打 1966 詢問臨時喘息調度；實際到場時效依各縣市人力與床位量能，沒有法定的 24 小時保證。急需替代人力可併洽勞動部自費「多元陪伴照顧服務」。",
                  cta: null,
                  ctaIcon: null,
                  href: null,
                  ctaClass: "",
                },
                {
                  num: "4",
                  title: "你也需要支持",
                  desc: "情緒撐不住，打安心專線，24 小時免費心理陪伴。",
                  cta: "打 1925", ctaIcon: "heart" as IconName,
                  href: "tel:1925",
                  ctaClass: "bg-apple-blue",
                },
              ].map((item) => (
                <div key={item.num} className="flex items-start gap-4 py-3 border-b border-hairline last:border-b-0">
                  <span className="text-[22px] font-bold text-outOfPocket leading-none shrink-0 w-6" aria-hidden="true">{item.num}</span>
                  <div className="flex-1 min-w-0">
                    <div className="text-[15px] font-semibold text-ink mb-0.5">{item.title}</div>
                    <div className="text-[13px] text-ink2 leading-relaxed">{item.desc}</div>
                  </div>
                  {item.href && item.cta && (
                    <a
                      href={item.href}
                      className={`shrink-0 inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-full text-[14px] font-bold text-white ${item.ctaClass} hover:opacity-90 transition-opacity`}
                    >
                      {item.ctaIcon && <Icon name={item.ctaIcon} size={15} />}
                      {item.cta}
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
