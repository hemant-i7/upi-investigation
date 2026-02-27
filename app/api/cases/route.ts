import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const cases = await prisma.investigationCase.findMany({
    orderBy: { createdAt: 'desc' }
  })
  return NextResponse.json(cases)
}
