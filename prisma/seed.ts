import 'dotenv/config'
import { prisma } from '../lib/prisma'

async function main() {
  await prisma.investigationCase.createMany({
    data: [
      {
        txn_id: 'UPI_TEST_001',
        customer_name: 'Hemant Kadam',
        customer_phone: '+917738705798',
        amount: 75000,
        merchant_name: 'Risky Merchant Pvt Ltd',
        status: 'PENDING'
      },
      {
        txn_id: 'UPI_TEST_002', 
        customer_name: 'Test User',
        customer_phone: '+919123456789',
        amount: 150000,
        merchant_name: 'Suspicious Vendor',
        status: 'PENDING'
      }
    ],
  })
  console.log('✅ Seed data created!')
}

main().catch(e => console.error(e)).finally(async () => await prisma.$disconnect())
