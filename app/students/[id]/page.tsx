'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import type { Student, LogWithStudent, AttitudeKey } from '@/lib/types'
import { ATTITUDES } from '@/lib/types'

export default function StudentDetailPage() {
  const params = useParams()
  const studentId = params.id as string

  const [student, setStudent] = useState<Student | null>(null)
  const [logs, setLogs] = useState<LogWithStudent[]>([])
  const [stats, setStats] = useState<{
    stats: { attitude: AttitudeKey; count: number }[]
    total: number
  } | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchStudentData = useCallback(async () => {
    try {
      setLoading(true)

      // 학생 정보 가져오기
      const studentRes = await fetch(`/api/students/${studentId}`)
      if (!studentRes.ok) throw new Error('학생 정보를 찾을 수 없습니다.')
      const studentData = await studentRes.json()
      setStudent(studentData)

      // 학생 기록 및 통계 가져오기
      const logsRes = await fetch(`/api/students/${studentId}/logs?stats=true`)
      if (!logsRes.ok) throw new Error('기록을 불러오는데 실패했습니다.')
      const logsData = await logsRes.json()
      setLogs(logsData.logs)
      setStats(logsData.stats)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [studentId])

  useEffect(() => {
    fetchStudentData()
  }, [fetchStudentData])

  const getAttitudeColor = (attitude: AttitudeKey) => {
    const colors = {
      excellent: 'text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900',
      good: 'text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900',
      average: 'text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-700',
      poor: 'text-orange-600 dark:text-orange-400 bg-orange-100 dark:bg-orange-900',
      very_poor: 'text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900',
    }
    return colors[attitude]
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
        <div className="text-gray-600 dark:text-gray-400">로딩 중...</div>
      </div>
    )
  }

  if (error || !student) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
        <div className="text-red-600 dark:text-red-400">{error || '학생을 찾을 수 없습니다.'}</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <Link
            href="/students"
            className="text-blue-600 dark:text-blue-400 hover:underline"
          >
            ← 학생 목록으로
          </Link>
        </div>

        {/* 학생 정보 카드 */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-6">
          <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-4">
            {student.name}
          </h1>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <span className="text-gray-600 dark:text-gray-400">학번:</span>{' '}
              <span className="text-gray-800 dark:text-white font-medium">
                {student.student_number}
              </span>
            </div>
            <div>
              <span className="text-gray-600 dark:text-gray-400">반:</span>{' '}
              <span className="text-gray-800 dark:text-white font-medium">
                {student.class}
              </span>
            </div>
          </div>
        </div>

        {/* 통계 카드 */}
        {stats && stats.total > 0 && (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-6">
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">
              수업태도 통계
            </h2>
            <div className="mb-4">
              <span className="text-gray-600 dark:text-gray-400">
                총 기록 수:
              </span>{' '}
              <span className="text-gray-800 dark:text-white font-medium">
                {stats.total}회
              </span>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              {Object.entries(ATTITUDES).map(([key, label]) => {
                const stat = stats.stats.find((s) => s.attitude === key)
                const count = stat?.count || 0
                const percentage =
                  stats.total > 0
                    ? ((count / stats.total) * 100).toFixed(1)
                    : '0.0'
                return (
                  <div
                    key={key}
                    className={`p-4 rounded-lg ${getAttitudeColor(
                      key as AttitudeKey
                    )}`}
                  >
                    <div className="text-sm font-medium mb-1">{label}</div>
                    <div className="text-2xl font-bold">{count}회</div>
                    <div className="text-xs">{percentage}%</div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* 기록 목록 */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">
            수업태도 기록
          </h2>

          {logs.length === 0 ? (
            <div className="text-center py-8 text-gray-600 dark:text-gray-400">
              아직 기록이 없습니다.
            </div>
          ) : (
            <div className="space-y-4">
              {logs.map((log) => (
                <div
                  key={log.id}
                  className="border border-gray-200 dark:border-gray-700 rounded-lg p-4"
                >
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex items-center gap-3">
                      <span className="text-gray-600 dark:text-gray-400">
                        {log.date}
                      </span>
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-medium ${getAttitudeColor(
                          log.attitude
                        )}`}
                      >
                        {ATTITUDES[log.attitude]}
                      </span>
                    </div>
                  </div>
                  {log.comment && (
                    <p className="text-gray-700 dark:text-gray-300 mt-2">
                      {log.comment}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
