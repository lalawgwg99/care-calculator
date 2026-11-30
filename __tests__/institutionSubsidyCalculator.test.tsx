import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import InstitutionSubsidyCalculator from "../components/InstitutionSubsidyCalculator";

describe("InstitutionSubsidyCalculator 輸入箝制", () => {
  it("月費 1e999 失焦後歸零", async () => {
    const user = userEvent.setup();
    render(<InstitutionSubsidyCalculator />);
    const fee = screen.getByLabelText(/機構月費/) as HTMLInputElement;
    await user.clear(fee);
    await user.type(fee, "1e999");
    await user.tab();
    expect(fee.value).toBe("0");
  });

  it("月費 -5000 失焦後歸零、月數 13 失焦後為 12", async () => {
    const user = userEvent.setup();
    render(<InstitutionSubsidyCalculator />);
    const fee = screen.getByLabelText(/機構月費/) as HTMLInputElement;
    const months = screen.getByLabelText(/認列月數/) as HTMLInputElement;
    await user.clear(fee);
    await user.type(fee, "-5000");
    await user.tab();
    expect(fee.value).toBe("0");
    await user.clear(months);
    await user.type(months, "13");
    await user.tab();
    expect(months.value).toBe("12");
  });
});
