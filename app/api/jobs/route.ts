import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/firebase'
import { collection, addDoc, serverTimestamp } from 'firebase/firestore'

export async function POST(req: NextRequest) {
  try {
    const data = await req.json()
    const datePattern = /^\d{4}-\d{2}-\d{2}$/
    const isValidDate = (value: unknown) => {
      if (typeof value !== 'string' || !datePattern.test(value)) return false
      const date = new Date(`${value}T00:00:00`)
      return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
    }

    if (
      !isValidDate(data?.proposedCollectionDate) ||
      !isValidDate(data?.requiredDeliveryDate) ||
      data.requiredDeliveryDate < data.proposedCollectionDate
    ) {
      return NextResponse.json({ error: 'Valid proposed collection and delivery dates are required' }, { status: 400 })
    }

    const jobData = {
      ...data,
      collectionFormStatus: 'new',
      deliveryFormStatus: 'new',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    const docRef = await addDoc(collection(db, 'jobs'), jobData)
    return NextResponse.json({ id: docRef.id }, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create job' }, { status: 500 })
  }
}
