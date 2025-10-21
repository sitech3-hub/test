import { NextRequest, NextResponse } from 'next/server'
import { getLogsByStudentId } from '@/lib/logs'
import { getStudentStats } from '@/lib/logs'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = parseInt(params.id)
    const searchParams = request.nextUrl.searchParams
    const includeStats = searchParams.get('stats') === 'true'

    const logs = getLogsByStudentId(id)

    if (includeStats) {
      const stats = getStudentStats(id)
      return NextResponse.json({ logs, stats })
    }

    return NextResponse.json(logs)
  } catch (error) {
    console.error('Error fetching student logs:', error)
    return NextResponse.json({ error: 'Failed to fetch student logs' }, { status: 500 })
  }
}
