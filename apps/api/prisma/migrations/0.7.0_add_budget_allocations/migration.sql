ALTER TABLE "Budget" ADD COLUMN "fundingAccountId" TEXT;

CREATE TYPE "BudgetAllocationDirection" AS ENUM ('ALLOCATE', 'WITHDRAW');

CREATE TABLE "BudgetAllocation" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "budgetId" TEXT NOT NULL,
  "sourceAccountId" TEXT NOT NULL,
  "amount" INTEGER NOT NULL,
  "direction" "BudgetAllocationDirection" NOT NULL,
  "transferId" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "BudgetAllocation_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "Budget_fundingAccountId_key" ON "Budget"("fundingAccountId");
CREATE UNIQUE INDEX "BudgetAllocation_transferId_key" ON "BudgetAllocation"("transferId");
CREATE INDEX "BudgetAllocation_userId_budgetId_idx" ON "BudgetAllocation"("userId", "budgetId");
CREATE INDEX "BudgetAllocation_budgetId_createdAt_idx" ON "BudgetAllocation"("budgetId", "createdAt");

ALTER TABLE "Budget" ADD CONSTRAINT "Budget_fundingAccountId_fkey" FOREIGN KEY ("fundingAccountId") REFERENCES "Account"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "BudgetAllocation" ADD CONSTRAINT "BudgetAllocation_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "BudgetAllocation" ADD CONSTRAINT "BudgetAllocation_budgetId_fkey" FOREIGN KEY ("budgetId") REFERENCES "Budget"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "BudgetAllocation" ADD CONSTRAINT "BudgetAllocation_sourceAccountId_fkey" FOREIGN KEY ("sourceAccountId") REFERENCES "Account"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "BudgetAllocation" ADD CONSTRAINT "BudgetAllocation_transferId_fkey" FOREIGN KEY ("transferId") REFERENCES "Transfer"("id") ON DELETE CASCADE ON UPDATE CASCADE;
