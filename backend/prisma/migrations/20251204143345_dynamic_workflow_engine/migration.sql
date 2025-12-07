-- AlterTable
ALTER TABLE "Rule" ADD COLUMN     "fieldName" TEXT NOT NULL DEFAULT 'status',
ADD COLUMN     "tableName" TEXT NOT NULL DEFAULT 'Order';

-- AlterTable
ALTER TABLE "Status" ADD COLUMN     "tableName" TEXT NOT NULL DEFAULT 'Order';

-- AlterTable
ALTER TABLE "TransitionLog" ADD COLUMN     "entityId" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "fieldName" TEXT NOT NULL DEFAULT 'status',
ADD COLUMN     "tableName" TEXT NOT NULL DEFAULT 'Order';

-- CreateTable
CREATE TABLE "StatusReason" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "statusId" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StatusReason_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "StatusReason_statusId_idx" ON "StatusReason"("statusId");

-- CreateIndex
CREATE UNIQUE INDEX "StatusReason_statusId_code_key" ON "StatusReason"("statusId", "code");

-- CreateIndex
CREATE INDEX "Rule_tableName_fieldName_idx" ON "Rule"("tableName", "fieldName");

-- CreateIndex
CREATE INDEX "Status_tableName_idx" ON "Status"("tableName");

-- CreateIndex
CREATE INDEX "TransitionLog_entityId_idx" ON "TransitionLog"("entityId");

-- CreateIndex
CREATE INDEX "TransitionLog_tableName_fieldName_idx" ON "TransitionLog"("tableName", "fieldName");

-- AddForeignKey
ALTER TABLE "StatusReason" ADD CONSTRAINT "StatusReason_statusId_fkey" FOREIGN KEY ("statusId") REFERENCES "Status"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
