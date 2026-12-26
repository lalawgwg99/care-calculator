/**
 * 首頁「本週大事」熱點條：每週更新只改這裡（日期＋標題＋連結）。
 * 第一條是主熱點，第二條是次熱點；都連站內文章。
 */
export interface HotTopic {
  /** 顯示日期，如 "12/25" */
  date: string;
  title: string;
  href: string;
}

export const HOT_TOPICS: HotTopic[] = [
  {
    date: "12/27",
    title: "本週大事：衛福部研議放寬外看家庭長照給付，未定案先看懂",
    href: "/blog/foreign-caregiver-gap-period",
  },
  {
    date: "12/23",
    title: "2027 最低工資，看護薪水要漲嗎",
    href: "/blog/foreign-caregiver-minimum-wage-2027",
  },
];
