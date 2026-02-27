import { NextRequest, NextResponse } from 'next/server'
import axios from 'axios'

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
        assistantId: process.env.VAPI_ASSISTANT_ID,
        phoneNumberId: process.env.VAPI_PHONE_NUMBER_ID,
        customer: { number: phone },
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.VAPI_API_KEY}`,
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
