import Database from 'better-sqlite3'
import path from 'path'

const dbPath = path.join(process.cwd(), 'teacher-log.db')
const db = new Database(dbPath)

// 데이터베이스 초기화
export function initDB() {
  // 학생 테이블
  db.exec(`
    CREATE TABLE IF NOT EXISTS students (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      student_number TEXT UNIQUE NOT NULL,
      class TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `)

  // 수업태도 기록 테이블
  db.exec(`
    CREATE TABLE IF NOT EXISTS logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER NOT NULL,
      date DATE NOT NULL,
      attitude TEXT NOT NULL,
      comment TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
    )
  `)

  // 인덱스 생성
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_logs_student_id ON logs(student_id);
    CREATE INDEX IF NOT EXISTS idx_logs_date ON logs(date);
    CREATE INDEX IF NOT EXISTS idx_logs_attitude ON logs(attitude);
  `)
}

// 애플리케이션 시작 시 DB 초기화
initDB()

export default db
