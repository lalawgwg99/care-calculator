import { buildPaydayIcs, decodePayslipConfirm, encodePayslipConfirm } from "@/lib/payslipConfirm";

describe("payslip confirm link", () => {
  test("編解碼往返，含中文姓名", () => {
    const code = encodePayslipConfirm({ month: "2026-12", net: 22210, lang: "id", name: "阿蒂" });
    expect(decodePayslipConfirm(code)).toEqual({ month: "2026-12", net: 22210, lang: "id", name: "阿蒂", done: false });
  });
  test("done 狀態往返", () => {
    const code = encodePayslipConfirm({ month: "2026-12", net: 22210, lang: "vi", done: true });
    expect(decodePayslipConfirm(code)?.done).toBe(true);
  });
  test("竄改金額回 null", () => {
    const code = encodePayslipConfirm({ month: "2026-12", net: 22210, lang: "id" });
    const tampered = encodePayslipConfirm({ month: "2026-12", net: 99999, lang: "id" }).split(".")[0] + "." + code.split(".")[1];
    expect(decodePayslipConfirm(tampered)).toBeNull();
  });
  test("亂碼回 null", () => {
    expect(decodePayslipConfirm("abc")).toBeNull();
    expect(decodePayslipConfirm("")).toBeNull();
  });
  test("ics 月循環與日期夾限", () => {
    const ics = buildPaydayIcs(5, new Date("2026-12-25T00:00:00Z"));
    expect(ics).toContain("RRULE:FREQ=MONTHLY;BYMONTHDAY=5");
    expect(buildPaydayIcs(31)).toContain("BYMONTHDAY=28");
  });
});
