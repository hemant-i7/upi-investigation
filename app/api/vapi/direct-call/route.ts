import { NextRequest, NextResponse } from 'next/server'
import axios from 'axios'

const VAPI_KEY = 'bd500d5c-a365-4179-b509-0cffd838201d'
const ASSISTANT_ID = '3658dd9b-9646-4b62-b339-bfb4fda4bee2'
const PHONE_NUMBER_ID = '33535ca8-9ba9-46cc-ab40-ea223f4e8083'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const rawPhone = String(body.phone || '')
    const customer_name = String(body.customer_name || 'Demo User')

    if (!rawPhone) {
      return NextResponse.json({ error: 'Phone is required' }, { status: 400 })
    }

    let phone = rawPhone
    if (!phone.startsWith('+')) {
      phone = '+' + phone.replace(/\D/g, '')
    }

    const vapiRes = await axios.post(
      'https://api.vapi.ai/call',
      {
        assistantId: ASSISTANT_ID,
        phoneNumberId: PHONE_NUMBER_ID,
        customer: { number: phone },
      },
      {
        headers: {
          Authorization: `Bearer ${VAPI_KEY}`,
          'Content-Type': 'application/json',
        },
      }
    )

    return NextResponse.json({ success: true, callId: vapiRes.data?.id, phone })
  } catch (error: unknown) {
    const err = error as { response?: { data?: unknown }; message?: string }
    console.error('Direct call error:', err.response?.data || err)
    return NextResponse.json(
      { error: (err.response?.data as { message?: string })?.message || err.message || 'Failed' },
      { status: 500 }
    )
  }
}
