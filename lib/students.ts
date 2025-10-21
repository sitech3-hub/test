import db from './db'
import type { Student } from './types'

export function getAllStudents(): Student[] {
  const stmt = db.prepare('SELECT * FROM students ORDER BY class, student_number')
  return stmt.all() as Student[]
}

export function getStudentById(id: number): Student | undefined {
  const stmt = db.prepare('SELECT * FROM students WHERE id = ?')
  return stmt.get(id) as Student | undefined
}

export function createStudent(data: Omit<Student, 'id' | 'created_at'>): Student {
  const stmt = db.prepare(
    'INSERT INTO students (name, student_number, class) VALUES (?, ?, ?)'
  )
  const result = stmt.run(data.name, data.student_number, data.class)
  return getStudentById(result.lastInsertRowid as number)!
}

export function updateStudent(id: number, data: Partial<Omit<Student, 'id' | 'created_at'>>): Student | undefined {
  const fields = []
  const values = []

  if (data.name !== undefined) {
    fields.push('name = ?')
    values.push(data.name)
  }
  if (data.student_number !== undefined) {
    fields.push('student_number = ?')
    values.push(data.student_number)
  }
  if (data.class !== undefined) {
    fields.push('class = ?')
    values.push(data.class)
  }

  if (fields.length === 0) return getStudentById(id)

  values.push(id)
  const stmt = db.prepare(`UPDATE students SET ${fields.join(', ')} WHERE id = ?`)
  stmt.run(...values)

  return getStudentById(id)
}

export function deleteStudent(id: number): boolean {
  const stmt = db.prepare('DELETE FROM students WHERE id = ?')
  const result = stmt.run(id)
  return result.changes > 0
}

export function searchStudents(query: string): Student[] {
  const stmt = db.prepare(
    'SELECT * FROM students WHERE name LIKE ? OR student_number LIKE ? OR class LIKE ? ORDER BY class, student_number'
  )
  const searchTerm = `%${query}%`
  return stmt.all(searchTerm, searchTerm, searchTerm) as Student[]
}
