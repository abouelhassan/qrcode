import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

interface ContactInfo {
  name: string
  phone: string
  email: string
  website: string
  bio: string
}

export async function GET() {
  try {
    // البحث عن أول سجل في قاعدة البيانات
    const contact = await db.contact.findFirst({
      orderBy: {
        createdAt: 'desc'
      }
    })

    if (!contact) {
      return NextResponse.json(null)
    }

    return NextResponse.json({
      name: contact.name,
      phone: contact.phone,
      email: contact.email,
      website: contact.website,
      bio: contact.bio
    })
  } catch (error) {
    console.error('Error fetching contact info:', error)
    return NextResponse.json(
      { error: 'Failed to fetch contact info' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const contactInfo: ContactInfo = await request.json()

    // التحقق من البيانات
    if (!contactInfo.name && !contactInfo.phone && !contactInfo.email && !contactInfo.website && !contactInfo.bio) {
      return NextResponse.json(
        { error: 'At least one field must be provided' },
        { status: 400 }
      )
    }

    // حذف السجلات القديمة (للحفاظ على سجل واحد فقط)
    await db.contact.deleteMany()

    // إنشاء سجل جديد
    const contact = await db.contact.create({
      data: {
        name: contactInfo.name || '',
        phone: contactInfo.phone || '',
        email: contactInfo.email || '',
        website: contactInfo.website || '',
        bio: contactInfo.bio || ''
      }
    })

    return NextResponse.json({
      name: contact.name,
      phone: contact.phone,
      email: contact.email,
      website: contact.website,
      bio: contact.bio,
      success: true
    })
  } catch (error) {
    console.error('Error saving contact info:', error)
    return NextResponse.json(
      { error: 'Failed to save contact info' },
      { status: 500 }
    )
  }
}