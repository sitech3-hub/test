import db from './db'
import type { Log, LogWithStudent, AttitudeKey } from './types'

export function getAllLogs(): LogWithStudent[] {
  const stmt = db.prepare(`
    SELECT
      logs.*,
      students.name as student_name,
      students.student_number as student_number,
      students.class as student_class
    FROM logs
    JOIN students ON logs.student_id = students.id
    ORDER BY logs.date DESC, students.class, students.student_number
  `)
  return stmt.all() as LogWithStudent[]
}

export function getLogById(id: number): LogWithStudent | undefined {
  const stmt = db.prepare(`
    SELECT
      logs.*,
      students.name as student_name,
      students.student_number as student_number,
      students.class as student_class
    FROM logs
    JOIN students ON logs.student_id = students.id
    WHERE logs.id = ?
  `)
  return stmt.get(id) as LogWithStudent | undefined
}

export function getLogsByStudentId(studentId: number): LogWithStudent[] {
  const stmt = db.prepare(`
    SELECT
      logs.*,
      students.name as student_name,
      students.student_number as student_number,
      students.class as student_class
    FROM logs
    JOIN students ON logs.student_id = students.id
    WHERE logs.student_id = ?
    ORDER BY logs.date DESC
  `)
  return stmt.all(studentId) as LogWithStudent[]
}

export function getLogsByDate(date: string): LogWithStudent[] {
  const stmt = db.prepare(`
    SELECT
      logs.*,
      students.name as student_name,
      students.student_number as student_number,
      students.class as student_class
    FROM logs
    JOIN students ON logs.student_id = students.id
    WHERE logs.date = ?
    ORDER BY students.class, students.student_number
  `)
  return stmt.all(date) as LogWithStudent[]
}

export function createLog(data: Omit<Log, 'id' | 'created_at'>): Log {
  const stmt = db.prepare(
    'INSERT INTO logs (student_id, date, attitude, comment) VALUES (?, ?, ?, ?)'
  )
  const result = stmt.run(data.student_id, data.date, data.attitude, data.comment || null)
  const getStmt = db.prepare('SELECT * FROM logs WHERE id = ?')
  return getStmt.get(result.lastInsertRowid as number) as Log
}

export function updateLog(id: number, data: Partial<Omit<Log, 'id' | 'created_at'>>): Log | undefined {
  const fields = []
  const values = []

  if (data.student_id !== undefined) {
    fields.push('student_id = ?')
    values.push(data.student_id)
  }
  if (data.date !== undefined) {
    fields.push('date = ?')
    values.push(data.date)
  }
  if (data.attitude !== undefined) {
    fields.push('attitude = ?')
    values.push(data.attitude)
  }
  if (data.comment !== undefined) {
    fields.push('comment = ?')
    values.push(data.comment)
  }

  if (fields.length === 0) {
    const stmt = db.prepare('SELECT * FROM logs WHERE id = ?')
    return stmt.get(id) as Log | undefined
  }

  values.push(id)
  const stmt = db.prepare(`UPDATE logs SET ${fields.join(', ')} WHERE id = ?`)
  stmt.run(...values)

  const getStmt = db.prepare('SELECT * FROM logs WHERE id = ?')
  return getStmt.get(id) as Log | undefined
}

export function deleteLog(id: number): boolean {
  const stmt = db.prepare('DELETE FROM logs WHERE id = ?')
  const result = stmt.run(id)
  return result.changes > 0
}

export function searchLogs(filters: {
  studentName?: string
  startDate?: string
  endDate?: string
  attitude?: AttitudeKey
}): LogWithStudent[] {
  let query = `
    SELECT
      logs.*,
      students.name as student_name,
      students.student_number as student_number,
      students.class as student_class
    FROM logs
    JOIN students ON logs.student_id = students.id
    WHERE 1=1
  `
  const params: any[] = []

  if (filters.studentName) {
    query += ' AND students.name LIKE ?'
    params.push(`%${filters.studentName}%`)
  }

  if (filters.startDate) {
    query += ' AND logs.date >= ?'
    params.push(filters.startDate)
  }

  if (filters.endDate) {
    query += ' AND logs.date <= ?'
    params.push(filters.endDate)
  }

  if (filters.attitude) {
    query += ' AND logs.attitude = ?'
    params.push(filters.attitude)
  }

  query += ' ORDER BY logs.date DESC, students.class, students.student_number'

  const stmt = db.prepare(query)
  return stmt.all(...params) as LogWithStudent[]
}

export function getStudentStats(studentId: number) {
  const stmt = db.prepare(`
    SELECT
      attitude,
      COUNT(*) as count
    FROM logs
    WHERE student_id = ?
    GROUP BY attitude
  `)
  const stats = stmt.all(studentId) as { attitude: AttitudeKey; count: number }[]

  const totalStmt = db.prepare('SELECT COUNT(*) as total FROM logs WHERE student_id = ?')
  const { total } = totalStmt.get(studentId) as { total: number }

  return {
    stats,
    total
  }
}
