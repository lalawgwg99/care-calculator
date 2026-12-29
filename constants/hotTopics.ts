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
    date: "12/29",
    title: "本週大事：重症家庭增聘第 2 名看護預告修法，1 月中旬上路先算錢",
    href: "/blog/foreign-caregiver-gap-period",
  },
  {
    date: "12/27",
    title: "衛福部研議放寬外看家庭長照給付，未定案先看懂",
    href: "/blog/foreign-caregiver-gap-period",
  },
];
