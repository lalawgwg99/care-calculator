import Icon from "@/components/Icon";
import FamilySplit from "@/components/FamilySplit";
import SourceList from "@/components/SourceList";
import type { Metadata } from "next";
import Link from "next/link";
import { absoluteUrl, pageAlternates } from "@/lib/site";
import { faqPageSchema, webApplicationSchema } from "@/lib/structuredData";

export const metadata: Metadata = {
  title: "照顧費家人分攤｜兄弟姊妹分攤長輩照顧費，結算表傳 LINE",
  description:
    "外籍看護薪資、機構月費、輔具醫療，兄弟姊妹怎麼分？填家人和比例、記下誰先付，自動算每人應出多少、誰轉給誰，結算表一鍵傳到家族 LINE 群組。免費，不用註冊。",
  alternates: pageAlternates("/tools/family-split"),
  openGraph: {
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "CarePilot 長照領航員" }],
    title: "照顧費家人分攤 | CarePilot 長照領航員",
    description: "先講好比例、記下誰先付，結算表傳到家族群組，錢的事寫下來才不吵架。",
    type: "website",
    url: absoluteUrl("/tools/family-split"),
  },
};

const FAQS = [
  {
    q: "比例一定要平均嗎？有人顧比較多天怎麼辦？",
    a: "不用平均，比例你們自己講好就好。常見分法有三種：平均分、依收入分（賺多的多出一點）、出力多的少出錢（住家裡照顧的人少分一點）。照顧天數可以填在名字旁邊給大家看，但工具不會把天數折算成錢——出力是心意，先講好比例、寫下來，比事後秤斤論兩好。",
  },
  {
    q: "家人打開連結，看到的跟我一樣嗎？他改了怎麼辦？",
    a: "一樣。連結裡帶著完整明細，不用註冊、不用登入，家人打開就是同一份。他如果改了數字（例如補上一筆他先付的醫療費），請他按「複製連結」把新連結傳回群組，大家以最新連結為準。舊連結不會自己更新，所以群組裡留最新那條就好。",
  },
  {
    q: "爸媽自己的錢要先用，還是子女先分攤？",
    a: "常見做法是先用爸媽自己的退休金、存款和長照補助，不夠的部分子女再分攤。民法扶養義務是依經濟能力分擔，不是強制平分，所以比例講好、寫下來最重要。這張表把補助和爸媽自付先扣掉、剩下的再分，帳會清楚很多。",
  },
  {
    q: "有人住國外或不出錢，怎麼辦？",
    a: "先把帳攤開給他看：每月固定多少、誰先墊、每人應出多少，結算表傳過去比口頭講有力。出力也可以折算談，例如陪診顧夜參考喘息給付每小時約 385 元。真的談不攏，家事調解或法律扶助可以幫忙，先把紀錄留好。",
  },
  {
    q: "資料會不會被別人看到？",
    a: "明細只存在連結本身和你這台裝置裡，沒有上傳到任何伺服器。換句話說，拿到連結的人就看得到內容，所以只傳給家人、不要公開貼。金額和姓名也不會送進統計工具。",
  },
];

export default function FamilySplitPage() {
  const appSchema = webApplicationSchema({
    name: "照顧費家人分攤",
    description:
      "外籍看護薪資、機構月費、輔具醫療，兄弟姊妹怎麼分？填家人和比例、記下誰先付，自動算每人應出多少、誰轉給誰，結算表一鍵傳到家族 LINE 群組。免費，不用註冊。",
    url: absoluteUrl("/tools/family-split"),
  });

  return (
    <main className="max-w-4xl lg:max-w-6xl mx-auto px-4 py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqPageSchema(FAQS)) }} />
      <div className="mb-8">
        <div className="inline-flex items-center gap-2 bg-teal-100 rounded-full px-4 py-2 mb-4">
          <Icon name="users" size={18} />
          <span className="text-[13px] font-semibold text-teal-800">家人一起算</span>
        </div>
        <h1 className="text-[30px] font-bold text-apple-gray-900 mb-3">
          照顧費家人分攤
        </h1>
        <p className="text-[15px] text-apple-gray-500 max-w-2xl leading-relaxed">
          照顧費先講好比例再記帳：例如三位家人平均分攤每月 26,352 元的外籍看護總費用，每人每月出 8,784 元。
          照顧長輩的錢，兄弟姊妹最容易因為「誰出得多」吵架。
          先講好比例、記下誰先付了什麼，這裡自動算每人應出多少、誰轉給誰，
          結算表傳到家族 LINE 群組，全家看同一份。免費、不用註冊。
        </p>
      </div>

      <section className="mb-10 max-w-2xl">
        <h2 className="text-[20px] font-bold text-apple-gray-900 mb-2">
          過年回家，照顧費怎麼談
        </h2>
        <p className="text-[15px] text-apple-gray-600 leading-relaxed">
          一年到頭，兄弟姊妹難得聚齊，照顧費最適合這時候談——
          先講感情，再講錢。先謝謝這一年出力最多的人，
          再把每月花多少、誰先墊的，一筆一筆寫進下面的表，
          算好傳到家族群組，全家看同一份。過完年各自回去，
          比例講好了，就不用每個月在群組裡重新吵一次。
        </p>
      </section>

      <FamilySplit />

      {/* 白話說明 */}
      <section className="mt-14">
        <h2 className="text-[20px] font-bold text-apple-gray-900 mb-4">
          分錢不吵架，先講好三件事
        </h2>
        <div className="grid md:grid-cols-2 gap-x-10 gap-y-6 max-w-4xl">
          <div>
            <h3 className="font-bold text-[16px] text-apple-gray-900 mb-1.5">
              比例先講，再花錢
            </h3>
            <p className="text-[14px] text-apple-gray-600 leading-relaxed">
              最常見的吵架不是錢多錢少，是「當初沒講好」。
              開始照顧前先把比例定下來：平均、依收入、還是出力多的少出錢，
              講好寫進這張表，之後每月照表結算，不用每筆重新談。
            </p>
          </div>
          <div>
            <h3 className="font-bold text-[16px] text-apple-gray-900 mb-1.5">
              誰先付，就記誰
            </h3>
            <p className="text-[14px] text-apple-gray-600 leading-relaxed">
              住得近的人常常先墊錢：看護薪資、醫療、輔具，
              墊久了沒人記得，委屈就累積。每筆記下誰先付，
              月底結算自動算誰該補給誰，墊錢的人不用開口討。
            </p>
          </div>
          <div>
            <h3 className="font-bold text-[16px] text-apple-gray-900 mb-1.5">
              出力寫出來，不折錢
            </h3>
            <p className="text-[14px] text-apple-gray-600 leading-relaxed">
              陪診、顧夜、跑醫院，這些沒辦法用錢算，
              但可以寫在結算表上讓大家看見。出力的人被看見、
              出錢的人出得明白，兩邊都不委屈。
            </p>
          </div>
          <div>
            <h3 className="font-bold text-[16px] text-apple-gray-900 mb-1.5">
              每月固定一天結算
            </h3>
            <p className="text-[14px] text-apple-gray-600 leading-relaxed">
              例如每月 5 號把結算表傳到家族群組，大家照表轉帳。
              固定節奏比「想到再算」好——拖越久，帳越亂、話越難開口。
            </p>
          </div>
        </div>
      </section>

      {/* 靜態範例表（可索引） */}
      <section className="mt-14 max-w-4xl">
        <h2 className="text-[20px] font-bold text-apple-gray-900 mb-2">範例：三位家人平均分攤</h2>
        <p className="text-[14px] text-apple-gray-600 leading-relaxed mb-4">
          每月照顧費總額 26,352 元（外籍看護總費用範例），大哥、二姊、我三人平均分，
          每人每月出 8,784 元。大哥先墊全額，二姊和我各轉 8,784 元給大哥就結清。
          數字校對日期 2026-12-25。
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-[14px] border-collapse">
            <thead>
              <tr className="border-b-2 border-apple-gray-300 text-left">
                <th className="py-2 pr-4 font-bold text-apple-gray-900">家人</th>
                <th className="py-2 pr-4 font-bold text-apple-gray-900">比例</th>
                <th className="py-2 pr-4 font-bold text-apple-gray-900 text-right">應出</th>
                <th className="py-2 font-bold text-apple-gray-900 text-right">已先付</th>
              </tr>
            </thead>
            <tbody className="text-apple-gray-700">
              <tr className="border-b border-apple-gray-200"><td className="py-2 pr-4">大哥</td><td className="py-2 pr-4">33.3%</td><td className="py-2 pr-4 text-right">8,784</td><td className="py-2 text-right">26,352</td></tr>
              <tr className="border-b border-apple-gray-200"><td className="py-2 pr-4">二姊</td><td className="py-2 pr-4">33.3%</td><td className="py-2 pr-4 text-right">8,784</td><td className="py-2 text-right">0</td></tr>
              <tr><td className="py-2 pr-4">我</td><td className="py-2 pr-4">33.3%</td><td className="py-2 pr-4 text-right">8,784</td><td className="py-2 text-right">0</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* FAQ */}
      <section className="mt-12">
        <h2 className="text-[20px] font-bold text-apple-gray-900 mb-4">常見問題</h2>
        <div className="space-y-3 max-w-4xl">
          {FAQS.map((f) => (
            <details
              key={f.q}
              className="bg-white rounded-[14px] shadow-apple border border-apple-gray-200/60 px-5 py-4 group"
            >
              <summary className="font-semibold text-[15px] text-apple-gray-900 cursor-pointer list-none flex items-center justify-between gap-3 min-h-[44px]">
                {f.q}
                <span className="text-teal-600 transition-transform group-open:rotate-45 text-lg leading-none">
                  ＋
                </span>
              </summary>
              <p className="mt-3 text-[14px] text-apple-gray-600 leading-relaxed">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <p className="mt-12 text-[15px] text-apple-gray-600">
        請外籍看護的家庭，發薪明細用
        <Link
          href="/tools/caregiver-payslip"
          className="text-teal-700 font-semibold underline underline-offset-4 mx-1"
        >
          外籍看護薪資單產生器
        </Link>
        ，薪資總額再拿回來這裡分。
      </p>
      <section aria-label="出力分工" className="mt-12 max-w-3xl">
        <h2 className="text-[22px] font-bold text-apple-gray-900 mb-3">錢之外，出力怎麼分？</h2>
        <p className="text-[15px] leading-relaxed text-apple-gray-700">
          公平很少等於平均。住得近的陪診、接送、臨時跑一趟；住得遠的管帳單、文件和申請；出錢多的，比例就多一點。
          先把分工講好，再談比例，吵架少一半。
        </p>
        <div className="mt-4 space-y-0">
          {[
            ["住得近", "陪診、接送、看護休假時接手"],
            ["住得遠", "管帳單、補助申請、文件保存"],
            ["主要照顧者", "出力最多，比例可以少一點，或由其他人補貼"],
          ].map(([who, what]) => (
            <div key={who} className="flex gap-4 border-t border-hairline py-3 text-[15px]">
              <span className="font-semibold text-ink w-24 shrink-0">{who}</span>
              <span className="text-apple-gray-700">{what}</span>
            </div>
          ))}
        </div>
        <p className="text-[15px] leading-relaxed text-apple-gray-700 mt-4">
          出力想折算成錢談，可以參考居家喘息服務的給付價格：每 2 小時 770 元、約每小時 385 元（衛福部長照給付基準，查證 2026-12-25）。
          這只是家人協議的參考尺，不是誰欠誰的帳，講好就好。
        </p>
        <h3 className="text-[17px] font-bold text-apple-gray-900 mt-6 mb-2">家庭會議三步驟</h3>
        <ol className="list-decimal pl-5 space-y-1.5 text-[15px] leading-relaxed text-apple-gray-700">
          <li>先謝謝出力最多的人，把這一年誰做了什麼講出來。</li>
          <li>把每月固定花多少攤開，用上面的表算比例與結算。</li>
          <li>講好就寫下來，結算表傳家族群組，下個月照表走。</li>
        </ol>
      </section>

            <section className="mt-12 max-w-3xl" aria-label="延伸閱讀">
        <h2 className="text-[20px] font-bold text-apple-gray-900 mb-2">分攤前，先把總額算清楚</h2>
        <Link href="/blog/foreign-caregiver-employer-costs" className="flex items-center gap-4 min-h-[64px] border-b border-apple-gray-200 group">
          <span className="flex-1 min-w-0">
            <span className="block text-[16px] font-semibold text-apple-gray-900 group-hover:text-teal-700">雇主每月總支出先算清楚</span>
            <span className="block text-[13px] text-apple-gray-500">請外籍看護每月固定支出逐項拆</span>
          </span>
          <span className="text-apple-gray-400 text-[20px]" aria-hidden="true">›</span>
        </Link>
        <Link href="/tools/institution-fees" className="flex items-center gap-4 min-h-[64px] border-b border-apple-gray-200 group">
          <span className="flex-1 min-w-0">
            <span className="block text-[16px] font-semibold text-apple-gray-900 group-hover:text-teal-700">住機構行情與問價清單</span>
            <span className="block text-[13px] text-apple-gray-500">各縣市收費標準與問價十項清單</span>
          </span>
          <span className="text-apple-gray-400 text-[20px]" aria-hidden="true">›</span>
        </Link>
        <Link href="/blog/ltc-tax-deduction-guide" className="flex items-center gap-4 min-h-[64px] border-b border-apple-gray-200 group">
          <span className="flex-1 min-w-0">
            <span className="block text-[16px] font-semibold text-apple-gray-900 group-hover:text-teal-700">分攤完，報稅誰申報</span>
            <span className="block text-[13px] text-apple-gray-500">長照扣除額誰申報先講好</span>
          </span>
          <span className="text-apple-gray-400 text-[20px]" aria-hidden="true">›</span>
        </Link>
      </section>
      <SourceList />
    </main>
  );
}
