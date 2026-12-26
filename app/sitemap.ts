import { MetadataRoute } from "next";
import { BLOG_POSTS, MOVED_BLOG_TO_TAICALC } from "@/constants/blogPosts";
import { SITE_URL } from "@/lib/site";

const BASE_URL = SITE_URL;

// 台湾各县市列表 - 用于GEO定位页面
const TAIWAN_CITIES = [
  { name: "台北市", slug: "taipei" },
  { name: "新北市", slug: "new-taipei" },
  { name: "桃園市", slug: "taoyuan" },
  { name: "台中市", slug: "taichung" },
  { name: "台南市", slug: "tainan" },
  { name: "高雄市", slug: "kaohsiung" },
  { name: "基隆市", slug: "keelung" },
  { name: "新竹市", slug: "hsinchu-city" },
  { name: "新竹縣", slug: "hsinchu-county" },
  { name: "苗栗縣", slug: "miaoli" },
  { name: "彰化縣", slug: "changhua" },
  { name: "南投縣", slug: "nantou" },
  { name: "雲林縣", slug: "yunlin" },
  { name: "嘉義市", slug: "chiayi-city" },
  { name: "嘉義縣", slug: "chiayi-county" },
  { name: "屏東縣", slug: "pingtung" },
  { name: "宜蘭縣", slug: "yilan" },
  { name: "花蓮縣", slug: "hualien" },
  { name: "台東縣", slug: "taitung" },
  { name: "澎湖縣", slug: "penghu" },
  { name: "金門縣", slug: "kinmen" },
  { name: "連江縣", slug: "lienchiang" },
];

// CMS等级页面 - 长尾关键词优化
const CMS_LEVELS = [1, 2, 3, 4, 5, 6, 7, 8];

export default function sitemap(): MetadataRoute.Sitemap {
  // 博客文章条目
  // 已搬 TaiCalc 的文章不進 sitemap（舊網址 301 過去）
  const blogEntries = BLOG_POSTS.filter((post) => !(post.slug in MOVED_BLOG_TO_TAICALC)).map((post) => ({
    url: `${BASE_URL}/blog/${post.slug}`,
    lastModified: new Date(post.updatedAt),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  // 县市地区长照页面 (GEO优化)
  const cityEntries = TAIWAN_CITIES.map((city) => ({
    url: `${BASE_URL}/${city.slug}/長照補助`,
    changeFrequency: "weekly" as const,
    priority: 0.6,
  }));

  return [
    // 首页 - 最高优先级
    {
      url: BASE_URL,
      changeFrequency: "weekly",
      priority: 1,
    },
    // 主要页面
    {
      url: `${BASE_URL}/blog`,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/tools`,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/search`,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/insurance`,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/about`,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    // 工具子页面（外看／機構補助／在宅 vs 機構已搬 TaiCalc，舊網址 301，不進 sitemap）
    {
      url: `${BASE_URL}/tools/care-report`,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/tools/caregiver-payslip`,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/tools/caregiver-payslip/rest-record`,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/tools/caregiver-payslip/settlement`,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/tools/caregiver-payslip/annual-record`,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/tools/institution-fees`,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/tools/family-split`,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/method`,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${BASE_URL}/privacy`,
      changeFrequency: "yearly",
      priority: 0.4,
    },
    {
      url: `${BASE_URL}/diary`,
      changeFrequency: "weekly",
      priority: 0.7,
    },
    // CMS等级专项页面
    ...CMS_LEVELS.map((level) => ({
      url: `${BASE_URL}/cms${level}`,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    // 县市GEO定位页面
    ...cityEntries,
    // 博客文章
    ...blogEntries,
  ];
}
