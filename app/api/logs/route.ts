import { NextRequest, NextResponse } from 'next/server'
import { getAllLogs, createLog, searchLogs, getLogsByDate } from '@/lib/logs'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const date = searchParams.get('date')
    const studentName = searchParams.get('studentName')
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')
    const attitude = searchParams.get('attitude')

    if (date) {
      const logs = getLogsByDate(date)
      return NextResponse.json(logs)
    }

    if (studentName || startDate || endDate || attitude) {
      const logs = searchLogs({
        studentName: studentName || undefined,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
        attitude: attitude as any,
      })
      return NextResponse.json(logs)
    }

    const logs = getAllLogs()
    return NextResponse.json(logs)
  } catch (error) {
    console.error('Error fetching logs:', error)
    return NextResponse.json({ error: 'Failed to fetch logs' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const data = await request.json()

    if (!data.student_id || !data.date || !data.attitude) {
      return NextResponse.json(
        { error: 'Student ID, date, and attitude are required' },
        { status: 400 }
      )
    }

    const log = createLog({
      student_id: data.student_id,
      date: data.date,
      attitude: data.attitude,
      comment: data.comment,
    })

    return NextResponse.json(log, { status: 201 })
  } catch (error) {
    console.error('Error creating log:', error)
    return NextResponse.json({ error: 'Failed to create log' }, { status: 500 })
  }
}
