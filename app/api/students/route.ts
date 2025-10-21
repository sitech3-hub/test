import { NextRequest, NextResponse } from 'next/server'
import { getAllStudents, createStudent, searchStudents } from '@/lib/students'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const query = searchParams.get('q')

    if (query) {
      const students = searchStudents(query)
      return NextResponse.json(students)
    }

    const students = getAllStudents()
    return NextResponse.json(students)
  } catch (error) {
    console.error('Error fetching students:', error)
    return NextResponse.json({ error: 'Failed to fetch students' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const data = await request.json()

    if (!data.name || !data.student_number || !data.class) {
      return NextResponse.json(
        { error: 'Name, student number, and class are required' },
        { status: 400 }
      )
    }

    const student = createStudent({
      name: data.name,
      student_number: data.student_number,
      class: data.class,
    })

    return NextResponse.json(student, { status: 201 })
  } catch (error: any) {
    console.error('Error creating student:', error)
    if (error.message?.includes('UNIQUE constraint failed')) {
      return NextResponse.json(
        { error: 'Student number already exists' },
        { status: 409 }
      )
    }
    return NextResponse.json({ error: 'Failed to create student' }, { status: 500 })
  }
}
