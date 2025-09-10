// Use dynamic import to avoid TypeScript module resolution issues
const { PrismaClient } = require('@prisma/client')
import bcrypt from 'bcryptjs'

const prisma = new (PrismaClient as any)()

async function main() {
  console.log(' Starting database seed...')

  // Create admin user
  const adminPassword = await bcrypt.hash('AdminPass@123', 12)
  const admin = await prisma.user.upsert({
    where: { email: 'admin@storerating.com' },
    update: {},
    create: {
      name: 'System Administrator User',
      email: 'admin@storerating.com',
      password: adminPassword,
      address: '123 Admin Street, Tech City, TC 12345, United States',
      role: 'ADMIN'
    }
  })

  // Create store owners
  const storeOwnerPassword = await bcrypt.hash('StorePass@123', 12)
  
  const storeOwner1 = await prisma.user.upsert({
    where: { email: 'john.smith@electromart.com' },
    update: {},
    create: {
      name: 'John Smith Electronics Store Owner',
      email: 'john.smith@electromart.com',
      password: storeOwnerPassword,
      address: '456 Business Ave, Commerce District, CD 54321, United States',
      role: 'STORE_OWNER'
    }
  })

  const storeOwner2 = await prisma.user.upsert({
    where: { email: 'owner2@example.com' },
    update: {},
    create: {
      name: 'Fashion Boutique Owner Sarah',
      email: 'owner2@example.com',
      password: storeOwnerPassword,
      address: '789 Style Boulevard, Fashion Quarter, FQ 98765, United States',
      role: 'STORE_OWNER'
    }
  })

  // Create normal users
  const userPassword = await bcrypt.hash('UserPass@123', 12)
  
  const user1 = await prisma.user.upsert({
    where: { email: 'alice.cooper@email.com' },
    update: {},
    create: {
      name: 'Alice Cooper Regular Customer',
      email: 'alice.cooper@email.com',
      password: userPassword,
      address: '321 Residential Lane, Suburb Heights, SH 13579, United States',
      role: 'NORMAL_USER'
    }
  })

  const user2 = await prisma.user.upsert({
    where: { email: 'user2@example.com' },
    update: {},
    create: {
      name: 'Shopping Enthusiast Emma',
      email: 'user2@example.com',
      password: userPassword,
      address: '654 Shopping Circle, Retail Valley, RV 24680, United States',
      role: 'NORMAL_USER'
    }
  })

  // Create stores
  const store1 = await prisma.store.upsert({
    where: { email: 'info@techworld.com' },
    update: {},
    create: {
      name: 'TechWorld Electronics Store',
      email: 'info@techworld.com',
      address: '100 Technology Plaza, Innovation District, ID 11111, United States',
      ownerId: storeOwner1.id
    }
  })

  const store2 = await prisma.store.upsert({
    where: { email: 'contact@fashionhub.com' },
    update: {},
    create: {
      name: 'Fashion Hub Boutique Store',
      email: 'contact@fashionhub.com',
      address: '200 Trendy Street, Designer District, DD 22222, United States',
      ownerId: storeOwner2.id
    }
  })

  // Create some ratings
  await prisma.rating.upsert({
    where: {
      userId_storeId: {
        userId: user1.id,
        storeId: store1.id
      }
    },
    update: {},
    create: {
      value: 5,
      userId: user1.id,
      storeId: store1.id
    }
  })

  await prisma.rating.upsert({
    where: {
      userId_storeId: {
        userId: user2.id,
        storeId: store1.id
      }
    },
    update: {},
    create: {
      value: 4,
      userId: user2.id,
      storeId: store1.id
    }
  })

  await prisma.rating.upsert({
    where: {
      userId_storeId: {
        userId: user1.id,
        storeId: store2.id
      }
    },
    update: {},
    create: {
      value: 5,
      userId: user1.id,
      storeId: store2.id
    }
  })

  console.log(' Database seeded successfully!')
  console.log('\n Test Credentials:')
  console.log('\n Admin:')
  console.log('  Email: admin@storerating.com')
  console.log('  Password: AdminPass@123')
  console.log('\n Store Owner 1:')
  console.log('  Email: john.smith@electromart.com')
  console.log('  Password: StorePass@123')
  console.log('\n Store Owner 2:')
  console.log('  Email: owner2@example.com')
  console.log('  Password: StorePass@123')
  console.log('\n Normal User 1:')
  console.log('  Email: alice.cooper@email.com')
  console.log('  Password: UserPass@123')
  console.log('\n Normal User 2:')
  console.log('  Email: user2@example.com')
  console.log('  Password: UserPass@123')

}

main()
  .catch((e) => {
    console.error(' Seed failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
