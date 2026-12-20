import { CITY_TRANSPORT_REGION } from "@/lib/cityTransport";
import { TRANSPORT_REGIONS } from "@/lib/policyData";
import { TAIWAN_CITIES } from "@/constants/pseoData";

/**
 * 交通接送分區對應《長期照顧服務申請及給付辦法》附表三
 * （民國 114 年 6 月 19 日修正，全國法規資料庫）。
 */
describe("縣市交通接送分區（附表三）", () => {
  test("22 縣市全部有分區", () => {
    expect(TAIWAN_CITIES).toHaveLength(22);
    for (const city of TAIWAN_CITIES) {
      expect(CITY_TRANSPORT_REGION[city.slug]).toBeDefined();
    }
    expect(Object.keys(CITY_TRANSPORT_REGION)).toHaveLength(22);
  });

  test("第一區 1,680：嘉義市、新竹市、基隆市、台北市", () => {
    for (const slug of ["chiayi-city", "hsinchu-city", "keelung", "taipei"]) {
      expect(CITY_TRANSPORT_REGION[slug]).toBe("region1");
    }
    expect(TRANSPORT_REGIONS.region1.monthlyQuota).toBe(1680);
  });

  test("第三區 2,000：屏東縣、高雄市、南投縣", () => {
    for (const slug of ["pingtung", "kaohsiung", "nantou"]) {
      expect(CITY_TRANSPORT_REGION[slug]).toBe("region3");
    }
    expect(TRANSPORT_REGIONS.region3.monthlyQuota).toBe(2000);
  });

  test("第四區 2,400：台東、花蓮、澎湖、金門、連江", () => {
    for (const slug of ["taitung", "hualien", "penghu", "kinmen", "lienchiang"]) {
      expect(CITY_TRANSPORT_REGION[slug]).toBe("region4");
    }
    expect(TRANSPORT_REGIONS.region4.monthlyQuota).toBe(2400);
  });

  test("其餘 10 縣市為第二區 1,840", () => {
    const region2 = Object.entries(CITY_TRANSPORT_REGION)
      .filter(([, r]) => r === "region2")
      .map(([slug]) => slug)
      .sort();
    expect(region2).toEqual(
      [
        "changhua",
        "chiayi-county",
        "hsinchu-county",
        "miaoli",
        "new-taipei",
        "taichung",
        "tainan",
        "taoyuan",
        "yilan",
        "yunlin",
      ].sort(),
    );
    expect(TRANSPORT_REGIONS.region2.monthlyQuota).toBe(1840);
  });
});
