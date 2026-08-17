import { PrismaClient, UserRole, VendorStatus, VendorNetworkLevel, VendorIndustry } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { faker } from '@faker-js/faker';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding Smart Procurement ERP System database...');

  // 1. Create Internal Users
  const adminPassword = await bcrypt.hash('Admin@123', 12);
  await prisma.user.upsert({
    where: { email: 'admin@smartprocurementerp.com' },
    update: {},
    create: {
      id: 'u1',
      name: 'Aarav Mehta',
      email: 'admin@smartprocurementerp.com',
      passwordHash: adminPassword,
      role: UserRole.ADMIN,
    },
  });

  const officerPassword = await bcrypt.hash('Officer@123', 12);
  await prisma.user.upsert({
    where: { email: 'priya@smartprocurementerp.com' },
    update: {},
    create: {
      id: 'u2',
      name: 'Priya Sharma',
      email: 'priya@smartprocurementerp.com',
      passwordHash: officerPassword,
      role: UserRole.PROCUREMENT_OFFICER,
    },
  });

  const managerPassword = await bcrypt.hash('Manager@123', 12);
  await prisma.user.upsert({
    where: { email: 'rajesh@smartprocurementerp.com' },
    update: {},
    create: {
      id: 'u3',
      name: 'Rajesh Patel',
      email: 'rajesh@smartprocurementerp.com',
      passwordHash: managerPassword,
      role: UserRole.MANAGER,
    },
  });

  // 2. Create Vendors
  const v1 = await prisma.vendor.upsert({
    where: { gstNumber: '27AAAAA1111A1Z1' },
    update: {},
    create: {
      id: 'v1',
      companyName: 'TechCorp Solutions',
      gstNumber: '27AAAAA1111A1Z1',
      category: 'IT',
      contactName: 'Vikram Gupta',
      contactEmail: 'user@techcorp.com',
      status: VendorStatus.ACTIVE,
      rating: 4.8,
      location: 'Maharashtra',
      networkLevel: VendorNetworkLevel.OFFICER,
      industry: VendorIndustry.IT,
      registeredForRole: UserRole.PROCUREMENT_OFFICER,
    },
  });

  const v2 = await prisma.vendor.upsert({
    where: { gstNumber: '29BBBBB2222B2Z2' },
    update: {},
    create: {
      id: 'v2',
      companyName: 'Logix Logistics',
      gstNumber: '29BBBBB2222B2Z2',
      category: 'Logistics',
      contactName: 'Anjali Nair',
      contactEmail: 'user@logix.com',
      status: VendorStatus.ACTIVE,
      rating: 4.2,
      location: 'Karnataka',
      networkLevel: VendorNetworkLevel.MANAGER,
      industry: VendorIndustry.LOGISTICS,
      registeredForRole: UserRole.MANAGER,
    },
  });

  const v3 = await prisma.vendor.upsert({
    where: { gstNumber: '07CCCCC3333C3Z3' },
    update: {},
    create: {
      id: 'v3',
      companyName: 'SteelCo Manufacturing',
      gstNumber: '07CCCCC3333C3Z3',
      category: 'Manufacturing',
      contactName: 'Amit Singh',
      contactEmail: 'user@steelco.com',
      status: VendorStatus.ACTIVE,
      rating: 3.9,
      location: 'Delhi',
      networkLevel: VendorNetworkLevel.OFFICER,
      industry: VendorIndustry.MANUFACTURING,
      registeredForRole: UserRole.PROCUREMENT_OFFICER,
    },
  });

  await prisma.vendor.upsert({
    where: { gstNumber: '19DDDDD4444D4Z4' },
    update: {},
    create: {
      id: 'v4',
      companyName: 'Global Exports LLC',
      gstNumber: '19DDDDD4444D4Z4',
      category: 'Office Supplies',
      contactName: 'Sanjay Dutt',
      contactEmail: 'deals@global.com',
      status: VendorStatus.BLACKLISTED,
      rating: 2.1,
      location: 'West Bengal',
      networkLevel: VendorNetworkLevel.MANAGER,
      industry: VendorIndustry.OTHER,
      registeredForRole: UserRole.MANAGER,
    },
  });

  // 2b. A pending self-registration in each queue, so the approval flow is
  // exercisable in dev/demo without manual data entry.
  await prisma.vendor.upsert({
    where: { gstNumber: '24EEEEE5555E5Z5' },
    update: {},
    create: {
      id: 'v5',
      companyName: 'Pioneer Healthcare Devices',
      gstNumber: '24EEEEE5555E5Z5',
      category: 'Healthcare',
      contactName: 'Meera Joshi',
      contactEmail: 'meera@pioneerhealth.example',
      status: VendorStatus.PENDING_APPROVAL,
      rating: 4.0,
      location: 'Gujarat',
      networkLevel: VendorNetworkLevel.OFFICER,
      industry: VendorIndustry.HEALTHCARE,
      registeredForRole: UserRole.PROCUREMENT_OFFICER,
    },
  });

  await prisma.vendor.upsert({
    where: { gstNumber: '33FFFFF6666F6Z6' },
    update: {},
    create: {
      id: 'v6',
      companyName: 'Coastal Construction Co.',
      gstNumber: '33FFFFF6666F6Z6',
      category: 'Construction',
      contactName: 'Karthik Iyer',
      contactEmail: 'karthik@coastalconstruction.example',
      status: VendorStatus.PENDING_APPROVAL,
      rating: 4.0,
      location: 'Tamil Nadu',
      networkLevel: VendorNetworkLevel.MANAGER,
      industry: VendorIndustry.CONSTRUCTION,
      registeredForRole: UserRole.MANAGER,
    },
  });

  // 2c. Generate 100+ Demo Database Vendors programmatically
  console.log('Generating 100 demo vendors...');
  const demoVendors = Array.from({ length: 100 }).map((_, i) => {
    const isManager = faker.datatype.boolean();
    return {
      id: `v-demo-${i}`,
      companyName: faker.company.name(),
      gstNumber: faker.string.alphanumeric({ length: 15, casing: 'upper' }),
      category: faker.commerce.department(),
      contactName: faker.person.fullName(),
      contactEmail: faker.internet.email(),
      status: faker.helpers.arrayElement([VendorStatus.ACTIVE, VendorStatus.INACTIVE, VendorStatus.BLACKLISTED, VendorStatus.PENDING_APPROVAL]),
      rating: faker.number.float({ min: 1, max: 5, multipleOf: 0.1 }),
      location: faker.location.state(),
      networkLevel: isManager ? VendorNetworkLevel.MANAGER : VendorNetworkLevel.OFFICER,
      industry: faker.helpers.arrayElement([VendorIndustry.IT, VendorIndustry.MANUFACTURING, VendorIndustry.CONSTRUCTION, VendorIndustry.HEALTHCARE, VendorIndustry.LOGISTICS, VendorIndustry.FMCG, VendorIndustry.EDUCATION, VendorIndustry.OTHER]),
      registeredForRole: isManager ? UserRole.MANAGER : UserRole.PROCUREMENT_OFFICER,
    };
  });

  await prisma.vendor.createMany({
    data: demoVendors,
    skipDuplicates: true,
  });

  // 3. Create Vendor Users associated with their emails
  const vendorPassword = await bcrypt.hash('Vendor@123', 12);
  
  await prisma.user.upsert({
    where: { email: 'user@techcorp.com' },
    update: {},
    create: {
      id: 'u4',
      name: 'Vikram Gupta',
      email: 'user@techcorp.com',
      passwordHash: vendorPassword,
      role: UserRole.VENDOR,
    },
  });

  await prisma.user.upsert({
    where: { email: 'user@logix.com' },
    update: {},
    create: {
      id: 'u5',
      name: 'Anjali Nair',
      email: 'user@logix.com',
      passwordHash: vendorPassword,
      role: UserRole.VENDOR,
    },
  });

  await prisma.user.upsert({
    where: { email: 'user@steelco.com' },
    update: {},
    create: {
      id: 'u6',
      name: 'Amit Singh',
      email: 'user@steelco.com',
      passwordHash: vendorPassword,
      role: UserRole.VENDOR,
    },
  });

  console.log('✅ Seeding complete!');
  console.log('Credentials Summary:');
  console.log('   Admin:    admin@smartprocurementerp.com / Admin@123');
  console.log('   Officer:  priya@smartprocurementerp.com / Officer@123');
  console.log('   Manager:  rajesh@smartprocurementerp.com / Manager@123');
  console.log('   Vendors:  user@techcorp.com, user@logix.com, user@steelco.com / Vendor@123');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
