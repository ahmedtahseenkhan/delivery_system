CREATE TYPE "PermissionModule" AS ENUM ('ORDERS', 'REPORTS', 'WORKFLOW', 'USERS');

CREATE TABLE "Branch" (
  "id" TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  "name" TEXT NOT NULL UNIQUE,
  "location" TEXT,
  "metadata" JSONB,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX "branch_name_idx" ON "Branch" ("name");

CREATE TABLE "Department" (
  "id" TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  "name" TEXT NOT NULL UNIQUE,
  "branchId" TEXT,
  "isGlobal" BOOLEAN NOT NULL DEFAULT FALSE,
  "metadata" JSONB,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT "Department_branchId_fkey" FOREIGN KEY ("branchId") REFERENCES "Branch"("id") ON DELETE SET NULL
);

CREATE INDEX "department_branch_idx" ON "Department" ("branchId");

CREATE TABLE "Role" (
  "id" TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  "name" TEXT NOT NULL UNIQUE,
  "description" TEXT,
  "departmentId" TEXT NOT NULL,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT "Role_departmentId_fkey" FOREIGN KEY ("departmentId") REFERENCES "Department"("id") ON DELETE CASCADE
);

CREATE TABLE "RolePermission" (
  "id" TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  "roleId" TEXT NOT NULL,
  "module" "PermissionModule" NOT NULL,
  "canRead" BOOLEAN NOT NULL DEFAULT TRUE,
  "canWrite" BOOLEAN NOT NULL DEFAULT FALSE,
  "canExecute" BOOLEAN NOT NULL DEFAULT FALSE,
  CONSTRAINT "RolePermission_roleId_fkey" FOREIGN KEY ("roleId") REFERENCES "Role"("id") ON DELETE CASCADE
);

CREATE INDEX "role_permission_role_idx" ON "RolePermission" ("roleId");
ALTER TABLE "RolePermission" ADD CONSTRAINT "role_module_unique" UNIQUE ("roleId", "module");

CREATE TABLE "User" (
  "id" TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  "email" TEXT NOT NULL UNIQUE,
  "username" TEXT UNIQUE,
  "passwordHash" TEXT NOT NULL,
  "firstName" TEXT,
  "lastName" TEXT,
  "branchId" TEXT,
  "departmentId" TEXT,
  "isActive" BOOLEAN NOT NULL DEFAULT TRUE,
  "metadata" JSONB,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT "User_branchId_fkey" FOREIGN KEY ("branchId") REFERENCES "Branch"("id") ON DELETE SET NULL,
  CONSTRAINT "User_departmentId_fkey" FOREIGN KEY ("departmentId") REFERENCES "Department"("id") ON DELETE SET NULL
);

CREATE INDEX "user_branch_idx" ON "User" ("branchId");
CREATE INDEX "user_department_idx" ON "User" ("departmentId");

CREATE TABLE "UserRole" (
  "id" TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  "userId" TEXT NOT NULL,
  "roleId" TEXT NOT NULL,
  CONSTRAINT "UserRole_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE,
  CONSTRAINT "UserRole_roleId_fkey" FOREIGN KEY ("roleId") REFERENCES "Role"("id") ON DELETE CASCADE
);

ALTER TABLE "UserRole" ADD CONSTRAINT "user_role_unique" UNIQUE ("userId", "roleId");
CREATE INDEX "user_role_role_idx" ON "UserRole" ("roleId");

