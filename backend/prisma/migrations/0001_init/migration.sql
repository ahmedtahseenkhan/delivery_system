CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Create Enum
CREATE TYPE "ServiceType" AS ENUM ('NORMAL', 'EXPRESS', 'RETURN', 'EXCHANGE', 'INTERNATIONAL', 'REFUND');

-- Status master table
CREATE TABLE "Status" (
  "id" TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  "code" TEXT NOT NULL UNIQUE,
  "name" TEXT NOT NULL,
  "description" TEXT,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "serviceTypes" "ServiceType"[] NOT NULL,
  "isActive" BOOLEAN NOT NULL DEFAULT TRUE,
  "metadata" JSONB,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX "status_sort_order_idx" ON "Status" ("sortOrder");

-- Status transitions table
CREATE TABLE "StatusTransition" (
  "id" TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  "fromStatusId" TEXT NOT NULL REFERENCES "Status"("id") ON DELETE CASCADE,
  "toStatusId" TEXT NOT NULL REFERENCES "Status"("id") ON DELETE CASCADE,
  "serviceTypes" "ServiceType"[] NOT NULL,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "isActive" BOOLEAN NOT NULL DEFAULT TRUE,
  "conditions" JSONB,
  "permissionTags" TEXT[] DEFAULT ARRAY[]::TEXT[],
  "validationMsg" TEXT,
  "autoActions" JSONB,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX "transition_from_idx" ON "StatusTransition" ("fromStatusId");
CREATE INDEX "transition_to_idx" ON "StatusTransition" ("toStatusId");
ALTER TABLE "StatusTransition" ADD CONSTRAINT "transition_from_to_unique" UNIQUE ("fromStatusId", "toStatusId");

-- User permissions table
CREATE TABLE "UserPermission" (
  "id" TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  "role" TEXT NOT NULL,
  "userId" TEXT,
  "allowedStatusIds" TEXT[] DEFAULT ARRAY[]::TEXT[],
  "serviceTypes" "ServiceType"[] NOT NULL,
  "branchIds" TEXT[] DEFAULT ARRAY[]::TEXT[],
  "conditions" JSONB,
  "metadata" JSONB,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX "user_permission_role_idx" ON "UserPermission" ("role");
CREATE INDEX "user_permission_user_idx" ON "UserPermission" ("userId");

-- Orders table (integration point)
CREATE TABLE "Order" (
  "id" TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  "reference" TEXT NOT NULL UNIQUE,
  "serviceType" "ServiceType" NOT NULL,
  "statusId" TEXT NOT NULL REFERENCES "Status"("id"),
  "branchId" TEXT NOT NULL,
  "isPaid" BOOLEAN NOT NULL DEFAULT FALSE,
  "codAmount" NUMERIC(12,2),
  "runsheetId" TEXT,
  "isRunsheetConfirmed" BOOLEAN NOT NULL DEFAULT FALSE,
  "customerName" TEXT,
  "customerPhone" TEXT,
  "destination" TEXT,
  "metadata" JSONB,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX "order_status_idx" ON "Order" ("statusId");
CREATE INDEX "order_reference_idx" ON "Order" ("reference");
CREATE INDEX "order_branch_idx" ON "Order" ("branchId");

-- Transition logs table
CREATE TABLE "TransitionLog" (
  "id" TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  "orderId" TEXT NOT NULL REFERENCES "Order"("id") ON DELETE CASCADE,
  "fromStatusId" TEXT REFERENCES "Status"("id"),
  "toStatusId" TEXT NOT NULL REFERENCES "Status"("id"),
  "userId" TEXT,
  "role" TEXT,
  "success" BOOLEAN NOT NULL DEFAULT TRUE,
  "message" TEXT,
  "context" JSONB,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX "log_order_idx" ON "TransitionLog" ("orderId");
CREATE INDEX "log_created_idx" ON "TransitionLog" ("createdAt");

