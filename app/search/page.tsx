'use client'

import { useState } from 'react'
import Link from 'next/link'
import type { LogWithStudent, AttitudeKey } from '@/lib/types'
import { ATTITUDES } from '@/lib/types'

export default function SearchPage() {
  const [logs, setLogs] = useState<LogWithStudent[]>([])
  const [filters, setFilters] = useState({
    studentName: '',
    startDate: '',
    endDate: '',
    attitude: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [hasSearched, setHasSearched] = useState(false)

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    setHasSearched(true)

    try {
      const params = new URLSearchParams()
      if (filters.studentName) params.append('studentName', filters.studentName)
      if (filters.startDate) params.append('startDate', filters.startDate)
      if (filters.endDate) params.append('endDate', filters.endDate)
      if (filters.attitude) params.append('attitude', filters.attitude)

      const res = await fetch(`/api/logs?${params.toString()}`)
      if (!res.ok) throw new Error('검색에 실패했습니다.')

      const data = await res.json()
      setLogs(data)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    setFilters({
      studentName: '',
      startDate: '',
      endDate: '',
      attitude: '',
    })
    setLogs([])
    setHasSearched(false)
    setError('')
  }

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

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-6">
          <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-6">
            기록 검색 및 필터
          </h1>

          <form onSubmit={handleSearch} className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-gray-700 dark:text-gray-300 mb-2">
                  학생 이름
                </label>
                <input
                  type="text"
                  value={filters.studentName}
                  onChange={(e) =>
                    setFilters({ ...filters, studentName: e.target.value })
                  }
                  placeholder="학생 이름으로 검색..."
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-gray-700 dark:text-gray-300 mb-2">
                  수업태도
                </label>
                <select
                  value={filters.attitude}
                  onChange={(e) =>
                    setFilters({ ...filters, attitude: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">전체</option>
                  {Object.entries(ATTITUDES).map(([key, label]) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-gray-700 dark:text-gray-300 mb-2">
                  시작 날짜
                </label>
                <input
                  type="date"
                  value={filters.startDate}
                  onChange={(e) =>
                    setFilters({ ...filters, startDate: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-gray-700 dark:text-gray-300 mb-2">
                  종료 날짜
                </label>
                <input
                  type="date"
                  value={filters.endDate}
                  onChange={(e) =>
                    setFilters({ ...filters, endDate: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="flex gap-3">
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors disabled:opacity-50"
              >
                {loading ? '검색 중...' : '검색'}
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="px-6 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              >
                초기화
              </button>
            </div>
          </form>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">
            검색 결과
          </h2>

          {error && (
            <div className="mb-4 p-3 bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-200 rounded-lg">
              {error}
            </div>
          )}

          {loading ? (
            <div className="text-center py-8 text-gray-600 dark:text-gray-400">
              검색 중...
            </div>
          ) : !hasSearched ? (
            <div className="text-center py-8 text-gray-600 dark:text-gray-400">
              검색 조건을 입력하고 검색 버튼을 클릭하세요.
            </div>
          ) : logs.length === 0 ? (
            <div className="text-center py-8 text-gray-600 dark:text-gray-400">
              검색 결과가 없습니다.
            </div>
          ) : (
            <>
              <div className="mb-4 text-gray-600 dark:text-gray-400">
                총 {logs.length}개의 기록을 찾았습니다.
              </div>
              <div className="space-y-4">
                {logs.map((log) => (
                  <div
                    key={log.id}
                    className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <Link
                            href={`/students/${log.student_id}`}
                            className="text-lg font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                          >
                            {log.student_name}
                          </Link>
                          <span className="text-sm text-gray-600 dark:text-gray-400">
                            {log.student_class} - {log.student_number}
                          </span>
                        </div>
                        <div className="flex items-center gap-3 mb-2">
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
                        {log.comment && (
                          <p className="text-gray-700 dark:text-gray-300">
                            {log.comment}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
