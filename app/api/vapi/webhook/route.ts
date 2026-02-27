import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    console.log('🔔 Vapi Webhook:', body.type)

    const { type, conversation } = body

    if (conversation && conversation.messages) {
      const lastMessage = conversation.messages[conversation.messages.length - 1]
      const content = lastMessage?.content || ''

      // Extract JSON response from assistant
      const jsonMatch = content.match(/\{[\s\S]*verification[\s\S]*\}/)
      if (jsonMatch) {
        try {
          const verification = JSON.parse(jsonMatch[0])
          const caseId = verification.case_id

          await prisma.investigationCase.update({
            where: { id: caseId },
            data: {
              status: 'VOICE_VERIFIED',
              voice_response: verification.verification,
              voice_confidence: verification.confidence,
              voice_notes: verification.additional_notes,
              voice_transcript: conversation.messages
            }
          })

          console.log(`✅ Case ${caseId} VERIFIED: ${verification.verification}`)
        } catch (e) {
          console.error('JSON parse error:', e)
        }
      }
    }

    return NextResponse.json({ status: 'ok' })
  } catch (error) {
    console.error('Webhook error:', error)
    return NextResponse.json({ error: 'Failed' }, { status: 500 })
  }
}
