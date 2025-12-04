/*
  Warnings:

  - You are about to drop the column `branchId` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `departmentId` on the `User` table. All the data in the column will be lost.
  - You are about to drop the `Branch` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Department` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Role` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `RolePermission` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `StatusTransition` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `UserPermission` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `UserRole` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "Department" DROP CONSTRAINT "Department_branchId_fkey";

-- DropForeignKey
ALTER TABLE "Role" DROP CONSTRAINT "Role_departmentId_fkey";

-- DropForeignKey
ALTER TABLE "RolePermission" DROP CONSTRAINT "RolePermission_roleId_fkey";

-- DropForeignKey
ALTER TABLE "StatusTransition" DROP CONSTRAINT "StatusTransition_fromStatusId_fkey";

-- DropForeignKey
ALTER TABLE "StatusTransition" DROP CONSTRAINT "StatusTransition_toStatusId_fkey";

-- DropForeignKey
ALTER TABLE "User" DROP CONSTRAINT "User_branchId_fkey";

-- DropForeignKey
ALTER TABLE "User" DROP CONSTRAINT "User_departmentId_fkey";

-- DropForeignKey
ALTER TABLE "UserRole" DROP CONSTRAINT "UserRole_roleId_fkey";

-- DropForeignKey
ALTER TABLE "UserRole" DROP CONSTRAINT "UserRole_userId_fkey";

-- DropIndex
DROP INDEX "User_branchId_idx";

-- DropIndex
DROP INDEX "User_departmentId_idx";

-- CreateTable (create Rule table first, before dropping StatusTransition)
CREATE TABLE "Rule" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "fromStatus" TEXT NOT NULL,
    "toStatus" TEXT NOT NULL,
    "priority" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "conditions" JSONB,
    "actions" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Rule_pkey" PRIMARY KEY ("id")
);

-- Migrate StatusTransition data to Rule table
INSERT INTO "Rule" ("id", "name", "fromStatus", "toStatus", "priority", "isActive", "conditions", "actions", "createdAt", "updatedAt")
SELECT 
    "StatusTransition"."id",
    CONCAT("fromStatus"."name", ' → ', "toStatus"."name") as "name",
    "fromStatus"."code" as "fromStatus",
    "toStatus"."code" as "toStatus",
    "StatusTransition"."sortOrder" as "priority",
    "StatusTransition"."isActive",
    "StatusTransition"."conditions",
    CASE 
        WHEN "StatusTransition"."autoActions" IS NOT NULL 
        THEN "StatusTransition"."autoActions"
        ELSE '{"actions": []}'::jsonb
    END as "actions",
    "StatusTransition"."createdAt",
    "StatusTransition"."updatedAt"
FROM "StatusTransition"
JOIN "Status" as "fromStatus" ON "StatusTransition"."fromStatusId" = "fromStatus"."id"
JOIN "Status" as "toStatus" ON "StatusTransition"."toStatusId" = "toStatus"."id";

-- AlterTable (remove branch and department columns from User)
ALTER TABLE "User" DROP COLUMN "branchId",
DROP COLUMN "departmentId";

-- DropTable
DROP TABLE "Branch";

-- DropTable
DROP TABLE "Department";

-- DropTable
DROP TABLE "Role";

-- DropTable
DROP TABLE "RolePermission";

-- DropTable
DROP TABLE "StatusTransition";

-- DropTable
DROP TABLE "UserPermission";

-- DropTable
DROP TABLE "UserRole";

-- DropEnum
DROP TYPE "PermissionModule";

-- CreateIndex
CREATE INDEX "Rule_fromStatus_toStatus_idx" ON "Rule"("fromStatus", "toStatus");

-- CreateIndex
CREATE INDEX "Rule_priority_idx" ON "Rule"("priority");

-- CreateIndex
CREATE INDEX "Rule_isActive_idx" ON "Rule"("isActive");

-- CreateIndex
CREATE INDEX "User_email_idx" ON "User"("email");
