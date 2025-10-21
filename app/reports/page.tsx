'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import type { Student } from '@/lib/types'

export default function ReportsPage() {
  const [students, setStudents] = useState<Student[]>([])
  const [filteredStudents, setFilteredStudents] = useState<Student[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchStudents()
  }, [])

  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredStudents(students)
    } else {
      const filtered = students.filter(
        (s) =>
          s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          s.student_number.includes(searchQuery) ||
          s.class.toLowerCase().includes(searchQuery.toLowerCase())
      )
      setFilteredStudents(filtered)
    }
  }, [searchQuery, students])

  const fetchStudents = async () => {
    try {
      setLoading(true)
      const res = await fetch('/api/students')
      const data = await res.json()
      setStudents(data)
      setFilteredStudents(data)
    } catch (err) {
      setError('학생 목록을 불러오는데 실패했습니다.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <Link
            href="/"
            className="text-blue-600 dark:text-blue-400 hover:underline"
          >
            ← 홈으로
          </Link>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
          <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-6">
            학생별 리포트
          </h1>

          <div className="mb-6">
            <input
              type="text"
              placeholder="이름, 학번, 반으로 검색..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-200 rounded-lg">
              {error}
            </div>
          )}

          {loading ? (
            <div className="text-center py-8 text-gray-600 dark:text-gray-400">
              로딩 중...
            </div>
          ) : filteredStudents.length === 0 ? (
            <div className="text-center py-8 text-gray-600 dark:text-gray-400">
              {searchQuery ? '검색 결과가 없습니다.' : '등록된 학생이 없습니다.'}
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredStudents.map((student) => (
                <Link
                  key={student.id}
                  href={`/students/${student.id}`}
                  className="block p-6 border border-gray-200 dark:border-gray-700 rounded-lg hover:shadow-lg hover:border-blue-500 dark:hover:border-blue-400 transition-all"
                >
                  <h3 className="text-xl font-semibold text-gray-800 dark:text-white mb-2">
                    {student.name}
                  </h3>
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    <div>{student.class}</div>
                    <div>{student.student_number}</div>
                  </div>
                  <div className="mt-4 text-blue-600 dark:text-blue-400 text-sm">
                    상세 보기 →
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
