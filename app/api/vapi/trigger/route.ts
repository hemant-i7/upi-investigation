import { NextRequest, NextResponse } from 'next/server'
import axios from 'axios'
import { prisma } from '@/lib/prisma'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { txn_id, customer_name, customer_phone, amount, merchant_name } = body

    // Create case
    const caseRecord = await prisma.investigationCase.upsert({
      where: { txn_id },
      update: { status: 'CALLING_CUSTOMER' },
      create: {
        txn_id,
        customer_name,
        customer_phone,
        amount,
        merchant_name,
        status: 'CALLING_CUSTOMER'
      }
    })

    // E.164 format (match AriseAi)
    let phone = customer_phone
    if (!phone.startsWith('+')) {
      phone = '+' + phone.replace(/\D/g, '')
    }

    // Vapi outbound call - payload format matches AriseAi app/api/call/route.ts
    const vapiRes = await axios.post('https://api.vapi.ai/call', {
      assistantId: process.env.VAPI_ASSISTANT_ID!,
      phoneNumberId: process.env.VAPI_PHONE_NUMBER_ID!,
      customer: { number: phone },
      assistantConfig: {
        overrides: {
          model: { model: 'gpt-4o-mini' },
          voice: { provider: 'playht', voiceId: 'pNInz6obpgDQGcFmaJgB' }
        },
        variables: {
          customer_name,
          customer_phone: phone,
          amount: amount.toString(),
          merchant_name,
          time: new Date().toLocaleString('en-IN'),
          device: 'Mobile',
          case_id: caseRecord.id
        }
      }
    }, {
      headers: {
        'Authorization': `Bearer ${process.env.VAPI_API_KEY}`,
        'Content-Type': 'application/json'
      }
    })

    return NextResponse.json({
      success: true,
      callId: vapiRes.data.id,
      caseId: caseRecord.id
    })

  } catch (error: unknown) {
    const err = error as { response?: { data?: unknown }; message?: string }
    console.error('Vapi error:', err.response?.data || err)
    return NextResponse.json({ error: err.message || 'Unknown error' }, { status: 500 })
  }
}
