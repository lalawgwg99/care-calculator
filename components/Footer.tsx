import Icon, { type IconName } from "@/components/Icon";
import Link from "next/link";
import Image from "next/image";
import { POLICY_VERSION } from "@/lib/policyData";

export default function Footer() {
  return (
    <footer className="w-full border-t border-hairline mt-16 no-print">
      <div className="max-w-5xl lg:max-w-6xl mx-auto px-4 py-8 sm:py-12">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 sm:gap-10 mb-8">
          {/* 左欄：品牌說明 */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Image src="/logo-mark.svg" alt="CarePilot 長照領航員 Logo" width={24} height={24} className="rounded-[7px]" />
              <span className="text-[16px] font-bold text-ink">CarePilot 長照領航員</span>
            </div>
            <p className="text-[14px] text-ink2 leading-relaxed mb-3">
              免費試算長照補助。數字先幫你算清楚，決定你自己做。
            </p>
            <p className="text-[12px] text-ink3 leading-relaxed">
              資料依據：衛生福利部公開資訊｜最後核對 {POLICY_VERSION}
            </p>
            <p className="text-[12px] text-ink3 leading-relaxed mt-2">
              <a href="mailto:mumu9988@muse.ai" className="hover:underline underline-offset-4">聯絡信箱</a>
            </p>
          </div>

          {/* 中欄：快速連結 */}
          <div>
            <h4 className="text-[12px] font-semibold text-ink3 uppercase tracking-[0.12em] mb-3">
              快速連結
            </h4>
            <ul>
              {[
                { href: "/", label: "首頁試算" },
                { href: "/blog", label: "長照知識庫" },
                { href: "/tools", label: "實用工具" },
                { href: "/search", label: "資源搜尋" },
                { href: "/insurance", label: "保險缺口試算" },
                { href: "/about", label: "關於我們" },
                { href: "/privacy", label: "隱私政策" },
              ].map((link) => (
                <li key={link.href} className="border-b border-hairline last:border-b-0">
                  <Link
                    href={link.href}
                    className="flex items-center min-h-[44px] text-[15px] text-ink2 hover:text-ink transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* 姊妹站：文意相關才連 */}
          <div className="sm:col-span-3 border-t border-hairline pt-4 -mt-2">
            <p className="text-[13px] text-ink3 leading-relaxed">
              相關工具：
              <a href="https://taicalc.com/care" className="text-ink2 hover:underline underline-offset-4 mx-1">TaiCalc 長照專區（補助試算）</a>·
              <a href="https://home365.taicalc.com" className="text-ink2 hover:underline underline-offset-4 mx-1">Home365 家電補助</a>·
              <a href="https://health.carepilot1966.com" className="text-ink2 hover:underline underline-offset-4 mx-1">保健品查核</a>
            </p>
          </div>

          {/* 右欄：緊急聯絡 */}
          <div>
            <h4 className="text-[12px] font-semibold text-ink3 uppercase tracking-[0.12em] mb-3">
              需要幫助？
            </h4>
            <div>
              <a
                href="tel:1966"
                className="flex items-center gap-3 min-h-[56px] border-b border-hairline group"
              >
                <span className="text-brand"><Icon name="phone" size={20} /></span>
                <div>
                  <div className="text-[16px] font-bold text-brand group-hover:underline underline-offset-4">
                    長照專線 1966
                  </div>
                  <div className="text-[12px] text-ink2 mt-0.5">
                    前 5 分鐘免費 · 週一至五 8:30–12:00、13:30–17:30
                  </div>
                </div>
              </a>
              <a
                href="tel:1925"
                className="flex items-center gap-3 min-h-[56px] group"
              >
                <span className="text-apple-blue"><Icon name="heart" size={20} /></span>
                <div>
                  <div className="text-[16px] font-bold text-apple-blue group-hover:underline underline-offset-4">
                    安心專線 1925
                  </div>
                  <div className="text-[12px] text-ink2 mt-0.5">
                    24 小時 · 照顧者心理支援
                  </div>
                </div>
              </a>
            </div>
          </div>
        </div>

        {/* 底部版權 */}
        <div className="pt-6 border-t border-hairline">
          <p className="text-[12px] text-ink3 leading-relaxed">
            © 2026 CarePilot 長照領航員 · 本工具用 2026 衛福部長照 3.0 法規試算，實際補助金額以各縣市照顧管理中心核定為準。
          </p>
        </div>
      </div>
    </footer>
  );
}
