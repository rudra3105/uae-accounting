// prisma/seed.ts
// Database seeding script for initial setup

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // 1. Create Roles
  console.log('Creating roles...');
  const adminRole = await prisma.role.upsert({
    where: { name: 'Admin' },
    update: {},
    create: {
      name: 'Admin',
      description: 'Full system access',
    },
  });

  const managerRole = await prisma.role.upsert({
    where: { name: 'Manager' },
    update: {},
    create: {
      name: 'Manager',
      description: 'Can manage sales, purchases, and inventory',
    },
  });

  const accountantRole = await prisma.role.upsert({
    where: { name: 'Accountant' },
    update: {},
    create: {
      name: 'Accountant',
      description: 'Can manage accounting and view reports',
    },
  });

  const cashierRole = await prisma.role.upsert({
    where: { name: 'Cashier' },
    update: {},
    create: {
      name: 'Cashier',
      description: 'Can only process sales at POS',
    },
  });

  // 2. Create Permissions for Manager Role
  console.log('Creating permissions...');
  const managerPermissions = [
    { module: 'sales', action: 'create' },
    { module: 'sales', action: 'read' },
    { module: 'sales', action: 'update' },
    { module: 'sales', action: 'delete' },
    { module: 'purchase', action: 'create' },
    { module: 'purchase', action: 'read' },
    { module: 'purchase', action: 'update' },
    { module: 'purchase', action: 'delete' },
    { module: 'inventory', action: 'create' },
    { module: 'inventory', action: 'read' },
    { module: 'inventory', action: 'update' },
    { module: 'reports', action: 'read' },
  ];

  for (const perm of managerPermissions) {
    await prisma.permission.upsert({
      where: {
        roleId_module_action: {
          roleId: managerRole.id,
          module: perm.module,
          action: perm.action,
        },
      },
      update: {},
      create: {
        roleId: managerRole.id,
        module: perm.module,
        action: perm.action,
      },
    });
  }

  // Accountant permissions
  const accountantPermissions = [
    { module: 'accounts', action: 'create' },
    { module: 'accounts', action: 'read' },
    { module: 'accounts', action: 'update' },
    { module: 'reports', action: 'read' },
    { module: 'sales', action: 'read' },
    { module: 'purchase', action: 'read' },
  ];

  for (const perm of accountantPermissions) {
    await prisma.permission.upsert({
      where: {
        roleId_module_action: {
          roleId: accountantRole.id,
          module: perm.module,
          action: perm.action,
        },
      },
      update: {},
      create: {
        roleId: accountantRole.id,
        module: perm.module,
        action: perm.action,
      },
    });
  }

  // Cashier permissions
  const cashierPermissions = [
    { module: 'sales', action: 'create' },
    { module: 'sales', action: 'read' },
  ];

  for (const perm of cashierPermissions) {
    await prisma.permission.upsert({
      where: {
        roleId_module_action: {
          roleId: cashierRole.id,
          module: perm.module,
          action: perm.action,
        },
      },
      update: {},
      create: {
        roleId: cashierRole.id,
        module: perm.module,
        action: perm.action,
      },
    });
  }

  // 3. Create Admin User
  console.log('Creating admin user...');
  const hashedPassword = await bcrypt.hash('admin123', 12);
  
  await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      email: 'admin@example.com',
      password: hashedPassword,
      name: 'System Administrator',
      phone: '+971501234567',
      roleId: adminRole.id,
      isActive: true,
    },
  });

  // 4. Create Company Settings
  console.log('Creating company settings...');
  await prisma.companySetting.upsert({
    where: { trn: '123456789012345' },
    update: {},
    create: {
      companyName: 'My Company LLC',
      companyNameArabic: 'شركتي ذ.م.م',
      trn: '123456789012345',
      registrationNumber: 'REG-123456',
      address: 'Business Bay, Dubai',
      city: 'Dubai',
      country: 'UAE',
      poBox: 'P.O. Box 12345',
      phone: '+971-4-1234567',
      email: 'info@mycompany.ae',
      website: 'www.mycompany.ae',
      baseCurrency: 'AED',
      financialYearStart: 1,
      financialYearEnd: 12,
      vatEnabled: true,
      defaultVatRate: 5.0,
    },
  });

  // 5. Create Chart of Accounts (System Accounts)
  console.log('Creating chart of accounts...');
  
  // Assets
  await prisma.account.upsert({
    where: { code: '1001' },
    update: {},
    create: {
      code: '1001',
      name: 'Cash',
      nameArabic: 'النقد',
      accountType: 'ASSET',
      isSystem: true,
      isActive: true,
    },
  });

  await prisma.account.upsert({
    where: { code: '1002' },
    update: {},
    create: {
      code: '1002',
      name: 'Bank',
      nameArabic: 'البنك',
      accountType: 'ASSET',
      isSystem: true,
      isActive: true,
    },
  });

  await prisma.account.upsert({
    where: { code: '1100' },
    update: {},
    create: {
      code: '1100',
      name: 'Accounts Receivable',
      nameArabic: 'الذمم المدينة',
      accountType: 'ASSET',
      isSystem: true,
      isActive: true,
    },
  });

  await prisma.account.upsert({
    where: { code: '1300' },
    update: {},
    create: {
      code: '1300',
      name: 'Inventory',
      nameArabic: 'المخزون',
      accountType: 'ASSET',
      isSystem: true,
      isActive: true,
    },
  });

  await prisma.account.upsert({
    where: { code: '1400' },
    update: {},
    create: {
      code: '1400',
      name: 'VAT Input (Recoverable)',
      nameArabic: 'ضريبة القيمة المضافة المدخلة',
      accountType: 'ASSET',
      isSystem: true,
      isActive: true,
    },
  });

  // Liabilities
  await prisma.account.upsert({
    where: { code: '2100' },
    update: {},
    create: {
      code: '2100',
      name: 'Accounts Payable',
      nameArabic: 'الذمم الدائنة',
      accountType: 'LIABILITY',
      isSystem: true,
      isActive: true,
    },
  });

  await prisma.account.upsert({
    where: { code: '2200' },
    update: {},
    create: {
      code: '2200',
      name: 'VAT Output (Payable)',
      nameArabic: 'ضريبة القيمة المضافة المخرجة',
      accountType: 'LIABILITY',
      isSystem: true,
      isActive: true,
    },
  });

  // Equity
  await prisma.account.upsert({
    where: { code: '3000' },
    update: {},
    create: {
      code: '3000',
      name: 'Owner Equity',
      nameArabic: 'حقوق الملكية',
      accountType: 'EQUITY',
      isSystem: true,
      isActive: true,
    },
  });

  // Revenue
  await prisma.account.upsert({
    where: { code: '4000' },
    update: {},
    create: {
      code: '4000',
      name: 'Sales Revenue',
      nameArabic: 'إيرادات المبيعات',
      accountType: 'REVENUE',
      isSystem: true,
      isActive: true,
    },
  });

  // Expenses
  await prisma.account.upsert({
    where: { code: '5000' },
    update: {},
    create: {
      code: '5000',
      name: 'Operating Expenses',
      nameArabic: 'المصروفات التشغيلية',
      accountType: 'EXPENSE',
      isSystem: false,
      isActive: true,
    },
  });

  // Cost of Goods Sold
  await prisma.account.upsert({
    where: { code: '6000' },
    update: {},
    create: {
      code: '6000',
      name: 'Cost of Goods Sold',
      nameArabic: 'تكلفة البضاعة المباعة',
      accountType: 'COST_OF_GOODS_SOLD',
      isSystem: true,
      isActive: true,
    },
  });

  // 6. Create Tax Rates
  console.log('Creating tax rates...');
  await prisma.taxRate.upsert({
    where: { id: 'default-vat' },
    update: {},
    create: {
      id: 'default-vat',
      name: 'Standard VAT',
      rate: 5.0,
      isDefault: true,
      isActive: true,
    },
  });

  await prisma.taxRate.upsert({
    where: { id: 'zero-rated' },
    update: {},
    create: {
      id: 'zero-rated',
      name: 'Zero Rated',
      rate: 0.0,
      isDefault: false,
      isActive: true,
    },
  });

  await prisma.taxRate.upsert({
    where: { id: 'exempt' },
    update: {},
    create: {
      id: 'exempt',
      name: 'Exempt',
      rate: 0.0,
      isDefault: false,
      isActive: true,
    },
  });

  // 7. Create Default Warehouse
  console.log('Creating default warehouse...');
  await prisma.warehouse.upsert({
    where: { id: 'main-warehouse' },
    update: {},
    create: {
      id: 'main-warehouse',
      name: 'Main Warehouse',
      nameArabic: 'المستودع الرئيسي',
      address: 'Dubai Industrial City',
      phone: '+971-4-1234567',
      isDefault: true,
      isActive: true,
    },
  });

  // 8. Create Financial Year
  console.log('Creating current financial year...');
  const currentYear = new Date().getFullYear();
  await prisma.financialYear.upsert({
    where: { id: `fy-${currentYear}` },
    update: {},
    create: {
      id: `fy-${currentYear}`,
      name: `FY ${currentYear}`,
      startDate: new Date(currentYear, 0, 1),
      endDate: new Date(currentYear, 11, 31),
      isCurrent: true,
      isClosed: false,
    },
  });

  // 9. Create Sample Categories
  console.log('Creating sample categories...');
  await prisma.category.upsert({
    where: { id: 'cat-electronics' },
    update: {},
    create: {
      id: 'cat-electronics',
      name: 'Electronics',
      nameArabic: 'الإلكترونيات',
      isActive: true,
    },
  });

  await prisma.category.upsert({
    where: { id: 'cat-food' },
    update: {},
    create: {
      id: 'cat-food',
      name: 'Food & Beverages',
      nameArabic: 'الأغذية والمشروبات',
      isActive: true,
    },
  });

  console.log('✅ Database seeded successfully!');
  console.log('\n📧 Admin credentials:');
  console.log('Email: admin@example.com');
  console.log('Password: admin123');
  console.log('\n⚠️  Please change the admin password after first login!');
}

main()
  .catch((e) => {
    console.error('Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
