import {
  buildFinancialReport,
  reportPeriod,
  reportQuerySchema,
  type FinancialRow,
} from "./financial-report";
import { Injectable, GoneException, BadRequestException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class ReportsService {
  constructor(private readonly prisma: PrismaService) {}

  async getFinancial(userId: string, raw: unknown) {
    const parsed = reportQuerySchema.safeParse(raw);
    if (!parsed.success) throw new BadRequestException("Invalid report parameters");
    try {
      const query = parsed.data;
      const period = reportPeriod(query);
      const rows: (Omit<FinancialRow, "category"> & { categoryId: string })[] =
        await this.prisma.transaction.findMany({
          where: {
            userId,
            account: { userId, currency: query.currency },
            transactionDate: {
              gte: new Date(period.previous.fromDate),
              lte: new Date(period.toDate),
            },
          },
          select: {
            id: true,
            userId: true,
            type: true,
            amount: true,
            transactionDate: true,
            account: { select: { userId: true, currency: true } },
            categoryId: true,
          },
          orderBy: [{ transactionDate: "asc" }, { id: "asc" }],
          take: 10001,
        });
      if (rows.length > 10000)
        throw new BadRequestException("Report record limit exceeded; select a shorter range");
      const categories: NonNullable<FinancialRow["category"]>[] =
        await this.prisma.category.findMany({
          where: { userId, id: { in: [...new Set(rows.map((row) => row.categoryId))] } },
          select: { id: true, userId: true, name: true, nameEn: true },
        });
      const owned = new Map(categories.map((category) => [category.id, category]));
      return buildFinancialReport(
        rows.map((row) => ({ ...row, category: owned.get(row.categoryId) ?? null })),
        userId,
        query
      );
    } catch (error) {
      if (error instanceof BadRequestException) throw error;
      // Never log or return rows/identifiers or a partial financial total.
      throw new BadRequestException("Report unavailable for this range");
    }
  }

  private retired(): never {
    throw new GoneException(
      "Unsafe legacy report retired. Use /reports/financial with from, to, currency and granularity."
    );
  }
  async getSummary(_userId: string) {
    return this.retired();
  }
  async getIncomeExpense(_userId: string) {
    return this.retired();
  }
  async getOverview(_userId: string, _query: unknown) {
    return this.retired();
  }
  async getTrends(_userId: string, _query: unknown) {
    return this.retired();
  }
  async getByCategory(_userId: string, _query: unknown) {
    return this.retired();
  }
  async getCategoryBreakdown(_userId: string, _query: unknown) {
    return this.retired();
  }

  async getBudgetPerformance(userId: string) {
    const budgets = await this.prisma.budget.findMany({
      where: { userId, isActive: true },
      include: { category: { select: { id: true, name: true, nameEn: true, type: true } } },
      orderBy: { createdAt: "desc" },
    });

    const result = [];
    for (const budget of budgets) {
      const where: any = {
        userId,
        type: "EXPENSE",
        transactionDate: {
          gte: budget.startDate,
          lte: budget.endDate,
        },
      };
      if (budget.categoryId) {
        where.categoryId = budget.categoryId;
      }

      const spentResult = await this.prisma.transaction.aggregate({
        where,
        _sum: { amount: true },
      });
      const spent = spentResult._sum.amount ?? 0;
      const remaining = budget.amount - spent;
      const percentageUsed = budget.amount > 0 ? (spent / budget.amount) * 100 : 0;

      result.push({
        budget: {
          id: budget.id,
          name: budget.name,
          amount: budget.amount,
          period: budget.period,
        },
        spent,
        remaining,
        percentageUsed,
        exceeded: spent > budget.amount,
      });
    }

    return result;
  }

  async getGoalProgress(userId: string) {
    const goals = await this.prisma.goal.findMany({
      where: { userId, isActive: true },
      orderBy: { createdAt: "desc" },
    });

    return goals.map((goal: any) => {
      const remaining = goal.targetAmount - goal.currentAmount;
      const percentageComplete =
        goal.targetAmount > 0 ? (goal.currentAmount / goal.targetAmount) * 100 : 0;
      return {
        goal: {
          id: goal.id,
          name: goal.name,
          targetAmount: goal.targetAmount,
          targetDate: goal.targetDate.toISOString(),
        },
        current: goal.currentAmount,
        remaining,
        percentageComplete,
        completed: goal.isCompleted,
      };
    });
  }
}
