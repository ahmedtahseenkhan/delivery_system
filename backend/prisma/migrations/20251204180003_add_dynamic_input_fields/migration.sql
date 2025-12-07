-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "assignedDriverId" TEXT,
ADD COLUMN     "currentBranchId" TEXT,
ADD COLUMN     "destinationBranchId" TEXT,
ALTER COLUMN "codAmount" SET DATA TYPE TEXT;

-- AlterTable
ALTER TABLE "Rule" ADD COLUMN     "inputFields" JSONB;

-- AddForeignKey
ALTER TABLE "Order" ADD CONSTRAINT "Order_assignedDriverId_fkey" FOREIGN KEY ("assignedDriverId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Order" ADD CONSTRAINT "Order_currentBranchId_fkey" FOREIGN KEY ("currentBranchId") REFERENCES "Branch"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Order" ADD CONSTRAINT "Order_destinationBranchId_fkey" FOREIGN KEY ("destinationBranchId") REFERENCES "Branch"("id") ON DELETE SET NULL ON UPDATE CASCADE;
