jest.mock("../src/prisma/prisma.service", () => ({ PrismaService: class {} }));
import { ReportsService } from "../src/reports/reports.service";
describe("report query security", () => {
  const findMany = jest.fn();
  const categories=jest.fn().mockResolvedValue([]);
  const service = new ReportsService({
    transaction: { findMany },
    category: { findMany: categories },
  } as any);
  beforeEach(() => findMany.mockReset());
  it("uses owned account+transaction and bounded deterministic query", async () => {
    findMany.mockResolvedValue([]);
    const result = await service.getFinancial("owner", {
      from: "1405/09/23",
      to: "1405/09/23",
      currency: "USD",
    });
    expect(findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          userId: "owner",
          account: { userId: "owner", currency: "USD" },
        }),
        orderBy: [{ transactionDate: "asc" }, { id: "asc" }],
        take: 10001,
      })
    );
    expect(result.currency).toBe("USD");
    expect(categories).toHaveBeenCalledWith(expect.objectContaining({where:expect.objectContaining({userId:"owner"})}));
  });
  it("invalid parameters never reach database", async () => {
    await expect(service.getFinancial("owner", { page: 1 })).rejects.toMatchObject({ status: 400 });
    expect(findMany).not.toHaveBeenCalled();
  });
  it("oversized results do not yield truncated totals", async () => {
    findMany.mockResolvedValue(Array(10001).fill({}));
    await expect(
      service.getFinancial("owner", { from: "1405/09/23", to: "1405/09/23", currency: "IRT" })
    ).rejects.toMatchObject({ status: 400 });
  });
  it("unsafe legacy report routes fail closed", async () => {
    await expect(service.getSummary("owner")).rejects.toMatchObject({ status: 410 });
    await expect(service.getTrends("owner", {})).rejects.toMatchObject({ status: 410 });
  });
});
