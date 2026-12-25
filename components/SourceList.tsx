import {
  EMPLOYER_SOURCES,
  SOURCES_CHECKED_AT,
} from "@/constants/officialSources";

/** 來源清單＋查證日期（學 PayslipKit/clause 的信任層） */
export default function SourceList() {
  return (
    <section className="mt-12 print:hidden" aria-label="資料來源">
      <h2 className="text-[20px] font-bold text-apple-gray-900 mb-1">
        數字從哪裡來
      </h2>
      <p className="text-[13px] text-apple-gray-500 mb-4">
        查證日期：{SOURCES_CHECKED_AT}。法規或費率調整時，以官方公告與繳費單為準。
      </p>
      <div className="max-w-4xl">
        {EMPLOYER_SOURCES.map((s) => (
          <a
            key={s.label}
            href={s.href}
            {...(s.href.startsWith("http")
              ? { target: "_blank", rel: "noopener noreferrer" }
              : {})}
            className="flex items-center gap-3 min-h-[52px] border-b border-apple-gray-200 py-2 group"
          >
            <span className="flex-1 min-w-0">
              <span className="block text-[15px] font-semibold text-apple-gray-900 group-hover:text-teal-700">
                {s.label}
              </span>
              <span className="block text-[13px] text-apple-gray-500">
                {s.detail}
              </span>
            </span>
            <span className="text-apple-gray-400 shrink-0" aria-hidden="true">
              ›
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}
