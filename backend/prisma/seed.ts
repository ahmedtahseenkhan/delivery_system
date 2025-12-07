import { PrismaClient, ServiceType, PermissionModule } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const STATUS_SEED = [
  { code: 'I', name: 'Not Collected', serviceTypes: [ServiceType.NORMAL, ServiceType.EXPRESS, ServiceType.RETURN] },
  { code: 'PU', name: 'Picked Up', serviceTypes: [ServiceType.NORMAL, ServiceType.EXPRESS] },
  { code: 'OTW', name: 'On The Way', serviceTypes: [ServiceType.NORMAL, ServiceType.EXPRESS, ServiceType.INTERNATIONAL] },
  { code: 'DLV', name: 'Delivered', serviceTypes: [ServiceType.NORMAL, ServiceType.EXPRESS, ServiceType.INTERNATIONAL] },
  { code: 'RTN', name: 'Return Initiated', serviceTypes: [ServiceType.RETURN, ServiceType.EXCHANGE] },
  { code: 'CMP', name: 'Completed', serviceTypes: [ServiceType.NORMAL, ServiceType.EXPRESS, ServiceType.RETURN] },
];

async function main() {
  console.log('🌱 Starting database seed...');

  // Seed statuses
  console.log('📊 Seeding statuses...');
  for (const [index, status] of STATUS_SEED.entries()) {
    const created = await prisma.status.upsert({
      where: { code: status.code },
      update: {
        name: status.name,
        serviceTypes: status.serviceTypes,
        isActive: true,
      },
      create: {
        ...status,
        sortOrder: index + 1,
      },
    });
    console.log(`  ✓ Status: ${created.code} - ${created.name}`);
  }

  // Seed Branch
  console.log('🏢 Seeding branches...');
  const mainBranch = await prisma.branch.upsert({
    where: { name: 'Main Branch' },
    update: {},
    create: {
      name: 'Main Branch',
      location: 'Headquarters',
    },
  });
  console.log(`  ✓ Branch: ${mainBranch.name}`);

  // Seed Departments
  console.log('🏛️  Seeding departments...');
  const operationsDept = await prisma.department.upsert({
    where: { name: 'Operations' },
    update: {},
    create: {
      name: 'Operations',
      branchId: mainBranch.id,
      isGlobal: false,
    },
  });

  const adminDept = await prisma.department.upsert({
    where: { name: 'Administration' },
    update: {},
    create: {
      name: 'Administration',
      branchId: mainBranch.id,
      isGlobal: true,
    },
  });

  const customerServiceDept = await prisma.department.upsert({
    where: { name: 'Customer Service' },
    update: {},
    create: {
      name: 'Customer Service',
      branchId: mainBranch.id,
      isGlobal: false,
    },
  });

  console.log(`  ✓ Department: ${operationsDept.name}`);
  console.log(`  ✓ Department: ${adminDept.name}`);
  console.log(`  ✓ Department: ${customerServiceDept.name}`);

  // Seed Roles with Permissions
  console.log('👥 Seeding roles and permissions...');

  // Admin Role
  const adminRole = await prisma.role.upsert({
    where: { name: 'Admin' },
    update: {},
    create: {
      name: 'Admin',
      description: 'Full system access',
      departmentId: adminDept.id,
    },
  });

  await prisma.rolePermission.deleteMany({ where: { roleId: adminRole.id } });
  await prisma.rolePermission.createMany({
    data: [
      { roleId: adminRole.id, module: PermissionModule.ORDERS, canRead: true, canWrite: true, canExecute: true },
      { roleId: adminRole.id, module: PermissionModule.REPORTS, canRead: true, canWrite: true, canExecute: true },
      { roleId: adminRole.id, module: PermissionModule.WORKFLOW, canRead: true, canWrite: true, canExecute: true },
      { roleId: adminRole.id, module: PermissionModule.USERS, canRead: true, canWrite: true, canExecute: true },
    ],
  });
  console.log(`  ✓ Role: ${adminRole.name} (Full Access)`);

  // Account Manager Role
  const accountManagerRole = await prisma.role.upsert({
    where: { name: 'Account Manager' },
    update: {},
    create: {
      name: 'Account Manager',
      description: 'Order management and user assignment',
      departmentId: adminDept.id,
    },
  });

  await prisma.rolePermission.deleteMany({ where: { roleId: accountManagerRole.id } });
  await prisma.rolePermission.createMany({
    data: [
      { roleId: accountManagerRole.id, module: PermissionModule.ORDERS, canRead: true, canWrite: true, canExecute: true },
      { roleId: accountManagerRole.id, module: PermissionModule.REPORTS, canRead: true, canWrite: false, canExecute: false },
      { roleId: accountManagerRole.id, module: PermissionModule.WORKFLOW, canRead: true, canWrite: false, canExecute: false },
      { roleId: accountManagerRole.id, module: PermissionModule.USERS, canRead: true, canWrite: false, canExecute: false },
    ],
  });
  console.log(`  ✓ Role: ${accountManagerRole.name}`);

  // Driver Role
  const driverRole = await prisma.role.upsert({
    where: { name: 'Driver' },
    update: {},
    create: {
      name: 'Driver',
      description: 'Pickup and delivery operations',
      departmentId: operationsDept.id,
    },
  });

  await prisma.rolePermission.deleteMany({ where: { roleId: driverRole.id } });
  await prisma.rolePermission.createMany({
    data: [
      { roleId: driverRole.id, module: PermissionModule.ORDERS, canRead: true, canWrite: false, canExecute: true },
      { roleId: driverRole.id, module: PermissionModule.REPORTS, canRead: false, canWrite: false, canExecute: false },
      { roleId: driverRole.id, module: PermissionModule.WORKFLOW, canRead: false, canWrite: false, canExecute: false },
      { roleId: driverRole.id, module: PermissionModule.USERS, canRead: false, canWrite: false, canExecute: false },
    ],
  });
  console.log(`  ✓ Role: ${driverRole.name}`);

  // Warehouse Staff Role
  const warehouseRole = await prisma.role.upsert({
    where: { name: 'Warehouse Staff' },
    update: {},
    create: {
      name: 'Warehouse Staff',
      description: 'Order receiving and sorting',
      departmentId: operationsDept.id,
    },
  });

  await prisma.rolePermission.deleteMany({ where: { roleId: warehouseRole.id } });
  await prisma.rolePermission.createMany({
    data: [
      { roleId: warehouseRole.id, module: PermissionModule.ORDERS, canRead: true, canWrite: false, canExecute: true },
      { roleId: warehouseRole.id, module: PermissionModule.REPORTS, canRead: false, canWrite: false, canExecute: false },
      { roleId: warehouseRole.id, module: PermissionModule.WORKFLOW, canRead: false, canWrite: false, canExecute: false },
      { roleId: warehouseRole.id, module: PermissionModule.USERS, canRead: false, canWrite: false, canExecute: false },
    ],
  });
  console.log(`  ✓ Role: ${warehouseRole.name}`);

  // Customer Service Role
  const customerServiceRole = await prisma.role.upsert({
    where: { name: 'Customer Service' },
    update: {},
    create: {
      name: 'Customer Service',
      description: 'Order tracking and customer support',
      departmentId: customerServiceDept.id,
    },
  });

  await prisma.rolePermission.deleteMany({ where: { roleId: customerServiceRole.id } });
  await prisma.rolePermission.createMany({
    data: [
      { roleId: customerServiceRole.id, module: PermissionModule.ORDERS, canRead: true, canWrite: false, canExecute: false },
      { roleId: customerServiceRole.id, module: PermissionModule.REPORTS, canRead: true, canWrite: false, canExecute: false },
      { roleId: customerServiceRole.id, module: PermissionModule.WORKFLOW, canRead: true, canWrite: false, canExecute: false },
      { roleId: customerServiceRole.id, module: PermissionModule.USERS, canRead: false, canWrite: false, canExecute: false },
    ],
  });
  console.log(`  ✓ Role: ${customerServiceRole.name}`);

  // Create Admin User
  console.log('👤 Seeding admin user...');
  const hashedPassword = await bcrypt.hash('admin123', 10);
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@delivery.com' },
    update: {},
    create: {
      email: 'admin@delivery.com',
      username: 'admin',
      passwordHash: hashedPassword,
      firstName: 'System',
      lastName: 'Administrator',
      branchId: mainBranch.id,
      departmentId: adminDept.id,
      isActive: true,
    },
  });

  // Assign Admin Role to Admin User
  await prisma.userRole.upsert({
    where: {
      userId_roleId: {
        userId: adminUser.id,
        roleId: adminRole.id,
      },
    },
    update: {},
    create: {
      userId: adminUser.id,
      roleId: adminRole.id,
    },
  });
  console.log(`  ✓ User: ${adminUser.email} (Admin)`);

  // Seed rules with role restrictions
  console.log('📋 Seeding rules with role restrictions...');

  const ruleConfigs = [
    {
      id: 'rule-I-PU',
      name: 'Not Collected → Picked Up',
      from: 'I',
      to: 'PU',
      roles: [driverRole.id, warehouseRole.id, accountManagerRole.id, adminRole.id],
    },
    {
      id: 'rule-PU-OTW',
      name: 'Picked Up → On The Way',
      from: 'PU',
      to: 'OTW',
      roles: [driverRole.id, accountManagerRole.id, adminRole.id],
    },
    {
      id: 'rule-OTW-DLV',
      name: 'On The Way → Delivered',
      from: 'OTW',
      to: 'DLV',
      roles: [driverRole.id, accountManagerRole.id, adminRole.id],
    },
    {
      id: 'rule-DLV-CMP',
      name: 'Delivered → Completed',
      from: 'DLV',
      to: 'CMP',
      roles: [accountManagerRole.id, adminRole.id],
    },
    {
      id: 'rule-CMP-RTN',
      name: 'Completed → Return Initiated',
      from: 'CMP',
      to: 'RTN',
      roles: [accountManagerRole.id, adminRole.id],
    },
  ];

  for (const [index, ruleConfig] of ruleConfigs.entries()) {
    const created = await prisma.rule.upsert({
      where: { id: ruleConfig.id },
      update: {
        name: ruleConfig.name,
        fromStatus: ruleConfig.from,
        toStatus: ruleConfig.to,
        priority: index + 1,
        isActive: true,
        allowedRoleIds: ruleConfig.roles,
      },
      create: {
        id: ruleConfig.id,
        name: ruleConfig.name,
        tableName: 'Order',
        fieldName: 'status',
        fromStatus: ruleConfig.from,
        toStatus: ruleConfig.to,
        priority: index + 1,
        isActive: true,
        allowedRoleIds: ruleConfig.roles,
        conditions: undefined,
        actions: [],
      },
    });
    console.log(`  ✓ Rule: ${created.name} (${ruleConfig.roles.length} roles)`);
  }

  console.log('✅ Database seeding completed!');
  console.log('\n📝 Default Admin Credentials:');
  console.log('   Email: admin@delivery.com');
  console.log('   Password: admin123');
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (error) => {
    // eslint-disable-next-line no-console
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });

