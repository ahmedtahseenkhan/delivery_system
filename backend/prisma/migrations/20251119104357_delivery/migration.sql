-- DropForeignKey
ALTER TABLE "Order" DROP CONSTRAINT "Order_statusId_fkey";

-- DropForeignKey
ALTER TABLE "StatusTransition" DROP CONSTRAINT "StatusTransition_fromStatusId_fkey";

-- DropForeignKey
ALTER TABLE "StatusTransition" DROP CONSTRAINT "StatusTransition_toStatusId_fkey";

-- DropForeignKey
ALTER TABLE "TransitionLog" DROP CONSTRAINT "TransitionLog_fromStatusId_fkey";

-- DropForeignKey
ALTER TABLE "TransitionLog" DROP CONSTRAINT "TransitionLog_orderId_fkey";

-- DropForeignKey
ALTER TABLE "TransitionLog" DROP CONSTRAINT "TransitionLog_toStatusId_fkey";

-- AlterTable
ALTER TABLE "Order" ALTER COLUMN "id" DROP DEFAULT,
ALTER COLUMN "createdAt" SET DATA TYPE TIMESTAMP(3),
ALTER COLUMN "updatedAt" DROP DEFAULT,
ALTER COLUMN "updatedAt" SET DATA TYPE TIMESTAMP(3);

-- AlterTable
ALTER TABLE "Status" ALTER COLUMN "id" DROP DEFAULT,
ALTER COLUMN "createdAt" SET DATA TYPE TIMESTAMP(3),
ALTER COLUMN "updatedAt" DROP DEFAULT,
ALTER COLUMN "updatedAt" SET DATA TYPE TIMESTAMP(3);

-- AlterTable
ALTER TABLE "StatusTransition" ALTER COLUMN "id" DROP DEFAULT,
ALTER COLUMN "createdAt" SET DATA TYPE TIMESTAMP(3),
ALTER COLUMN "updatedAt" DROP DEFAULT,
ALTER COLUMN "updatedAt" SET DATA TYPE TIMESTAMP(3);

-- AlterTable
ALTER TABLE "TransitionLog" ALTER COLUMN "id" DROP DEFAULT,
ALTER COLUMN "createdAt" SET DATA TYPE TIMESTAMP(3);

-- AlterTable
ALTER TABLE "UserPermission" ALTER COLUMN "id" DROP DEFAULT,
ALTER COLUMN "createdAt" SET DATA TYPE TIMESTAMP(3),
ALTER COLUMN "updatedAt" DROP DEFAULT,
ALTER COLUMN "updatedAt" SET DATA TYPE TIMESTAMP(3);

-- AddForeignKey
ALTER TABLE "StatusTransition" ADD CONSTRAINT "StatusTransition_fromStatusId_fkey" FOREIGN KEY ("fromStatusId") REFERENCES "Status"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StatusTransition" ADD CONSTRAINT "StatusTransition_toStatusId_fkey" FOREIGN KEY ("toStatusId") REFERENCES "Status"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Order" ADD CONSTRAINT "Order_statusId_fkey" FOREIGN KEY ("statusId") REFERENCES "Status"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TransitionLog" ADD CONSTRAINT "TransitionLog_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TransitionLog" ADD CONSTRAINT "TransitionLog_fromStatusId_fkey" FOREIGN KEY ("fromStatusId") REFERENCES "Status"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TransitionLog" ADD CONSTRAINT "TransitionLog_toStatusId_fkey" FOREIGN KEY ("toStatusId") REFERENCES "Status"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- RenameIndex
ALTER INDEX "order_branch_idx" RENAME TO "Order_branchId_idx";

-- RenameIndex
ALTER INDEX "order_reference_idx" RENAME TO "Order_reference_idx";

-- RenameIndex
ALTER INDEX "order_status_idx" RENAME TO "Order_statusId_idx";

-- RenameIndex
ALTER INDEX "status_sort_order_idx" RENAME TO "Status_sortOrder_idx";

-- RenameIndex
ALTER INDEX "transition_from_idx" RENAME TO "StatusTransition_fromStatusId_idx";

-- RenameIndex
ALTER INDEX "transition_from_to_unique" RENAME TO "StatusTransition_fromStatusId_toStatusId_key";

-- RenameIndex
ALTER INDEX "transition_to_idx" RENAME TO "StatusTransition_toStatusId_idx";

-- RenameIndex
ALTER INDEX "log_created_idx" RENAME TO "TransitionLog_createdAt_idx";

-- RenameIndex
ALTER INDEX "log_order_idx" RENAME TO "TransitionLog_orderId_idx";

-- RenameIndex
ALTER INDEX "user_permission_role_idx" RENAME TO "UserPermission_role_idx";

-- RenameIndex
ALTER INDEX "user_permission_user_idx" RENAME TO "UserPermission_userId_idx";
