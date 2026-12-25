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
    date: "12/25",
    title: "本週大事：空窗期修法草案將出爐，替代人力 1 月試辦",
    href: "/blog/foreign-caregiver-gap-period",
  },
  {
    date: "12/23",
    title: "2027 最低工資，看護薪水要漲嗎",
    href: "/blog/foreign-caregiver-minimum-wage-2027",
  },
];
