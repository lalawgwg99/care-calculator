import type { TransportRegion } from './policyData';

/**
 * 交通接送給付分區：依《長期照顧服務申請及給付辦法》附表三
 * （民國 114 年 6 月 19 日修正，全國法規資料庫 law.moj.gov.tw，PCode=L0070059）。
 * 第一區：嘉義市、新竹市、基隆市、臺北市
 * 第二區：彰化縣、桃園市、雲林縣、新竹縣、苗栗縣、嘉義縣、新北市、宜蘭縣、臺南市、臺中市
 * 第三區：屏東縣、高雄市、南投縣
 * 第四區：臺東縣、花蓮縣、澎湖縣、金門縣、連江縣，及 48 個偏遠鄉鎮市區
 */
export const CITY_TRANSPORT_REGION: Record<string, TransportRegion> = {
  'taipei': 'region1',
  'keelung': 'region1',
  'hsinchu-city': 'region1',
  'chiayi-city': 'region1',
  'new-taipei': 'region2',
  'taoyuan': 'region2',
  'taichung': 'region2',
  'tainan': 'region2',
  'hsinchu-county': 'region2',
  'miaoli': 'region2',
  'changhua': 'region2',
  'yunlin': 'region2',
  'chiayi-county': 'region2',
  'yilan': 'region2',
  'kaohsiung': 'region3',
  'nantou': 'region3',
  'pingtung': 'region3',
  'hualien': 'region4',
  'taitung': 'region4',
  'penghu': 'region4',
  'kinmen': 'region4',
  'lienchiang': 'region4',
};

/** 附表三列為第四區的偏遠鄉鎮市區（48 個），依縣市整理。 */
export const REMOTE_TOWNSHIPS: Record<string, string> = {
  'new-taipei': '烏來區、石碇區、坪林區、平溪區、雙溪區、貢寮區',
  'taoyuan': '復興區',
  'tainan': '楠西區、南化區、左鎮區、龍崎區',
  'hsinchu-county': '五峰鄉、尖石鄉、關西鎮、峨眉鄉',
  'miaoli': '泰安鄉、南庄鄉、獅潭鄉、三灣鄉',
  'taichung': '和平區',
  'nantou': '仁愛鄉、信義鄉、魚池鄉、中寮鄉、國姓鄉、鹿谷鄉',
  'chiayi-county': '阿里山鄉、番路鄉、大埔鄉',
  'kaohsiung': '那瑪夏區、桃源區、茂林區、田寮區、六龜區、甲仙區、杉林區',
  'pingtung': '三地門鄉、霧臺鄉、瑪家鄉、泰武鄉、來義鄉、春日鄉、獅子鄉、牡丹鄉、滿州鄉、琉球鄉',
  'yilan': '大同鄉、南澳鄉',
};

