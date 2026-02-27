import { PrismaClient } from '@prisma/client'
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3'

declare global {
  var prisma: PrismaClient | undefined
}

import path from 'path'

const dbUrl = process.env.DATABASE_URL || 'file:./dev.db'
const dbPath = path.resolve(process.cwd(), dbUrl.replace(/^file:/, ''))
const adapter = new PrismaBetterSqlite3({ url: dbPath })

const prismaClient = () => new PrismaClient({ adapter })

export const prisma = globalThis.prisma ?? prismaClient()

if (process.env.NODE_ENV !== 'production') globalThis.prisma = prisma
