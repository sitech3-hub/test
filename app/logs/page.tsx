'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import type { Student, LogWithStudent, AttitudeKey } from '@/lib/types'
import { ATTITUDES } from '@/lib/types'

export default function LogsPage() {
  const [logs, setLogs] = useState<LogWithStudent[]>([])
  const [students, setStudents] = useState<Student[]>([])
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split('T')[0]
  )
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingLog, setEditingLog] = useState<LogWithStudent | null>(null)
  const [formData, setFormData] = useState({
    student_id: '',
    date: new Date().toISOString().split('T')[0],
    attitude: 'average' as AttitudeKey,
    comment: '',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStudents()
  }, [])

  const fetchStudents = async () => {
    try {
      const res = await fetch('/api/students')
      const data = await res.json()
      setStudents(data)
    } catch (err) {
      setError('학생 목록을 불러오는데 실패했습니다.')
    }
  }

  const fetchLogsByDate = useCallback(async () => {
    try {
      setLoading(true)
      const res = await fetch(`/api/logs?date=${selectedDate}`)
      const data = await res.json()
      setLogs(data)
    } catch (err) {
      setError('기록을 불러오는데 실패했습니다.')
    } finally {
      setLoading(false)
    }
  }, [selectedDate])

  useEffect(() => {
    fetchLogsByDate()
  }, [fetchLogsByDate])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    try {
      const url = editingLog ? `/api/logs/${editingLog.id}` : '/api/logs'
      const method = editingLog ? 'PUT' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          student_id: parseInt(formData.student_id),
        }),
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || '저장에 실패했습니다.')
      }

      await fetchLogsByDate()
      closeModal()
    } catch (err: any) {
      setError(err.message)
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('정말로 이 기록을 삭제하시겠습니까?')) return

    try {
      const res = await fetch(`/api/logs/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('삭제에 실패했습니다.')
      await fetchLogsByDate()
    } catch (err: any) {
      setError(err.message)
    }
  }

  const openModal = (log?: LogWithStudent) => {
    if (log) {
      setEditingLog(log)
      setFormData({
        student_id: log.student_id.toString(),
        date: log.date,
        attitude: log.attitude,
        comment: log.comment || '',
      })
    } else {
      setEditingLog(null)
      setFormData({
        student_id: '',
        date: selectedDate,
        attitude: 'average',
        comment: '',
      })
    }
    setError('')
    setIsModalOpen(true)
  }

  const closeModal = () => {
    setIsModalOpen(false)
    setEditingLog(null)
    setFormData({
      student_id: '',
      date: new Date().toISOString().split('T')[0],
      attitude: 'average',
      comment: '',
    })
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

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-3xl font-bold text-gray-800 dark:text-white">
              수업태도 기록
            </h1>
            <button
              onClick={() => openModal()}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
            >
              + 기록 추가
            </button>
          </div>

          <div className="mb-6">
            <label className="block text-gray-700 dark:text-gray-300 mb-2">
              날짜 선택
            </label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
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
          ) : logs.length === 0 ? (
            <div className="text-center py-8 text-gray-600 dark:text-gray-400">
              이 날짜의 기록이 없습니다.
            </div>
          ) : (
            <div className="space-y-4">
              {logs.map((log) => (
                <div
                  key={log.id}
                  className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
                          {log.student_name}
                        </h3>
                        <span className="text-sm text-gray-600 dark:text-gray-400">
                          {log.student_class} - {log.student_number}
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
                    <div className="flex gap-2">
                      <button
                        onClick={() => openModal(log)}
                        className="text-blue-600 dark:text-blue-400 hover:underline"
                      >
                        수정
                      </button>
                      <button
                        onClick={() => handleDelete(log.id)}
                        className="text-red-600 dark:text-red-400 hover:underline"
                      >
                        삭제
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-md w-full p-6">
            <h2 className="text-2xl font-bold mb-4 text-gray-800 dark:text-white">
              {editingLog ? '기록 수정' : '새 기록 추가'}
            </h2>

            {error && (
              <div className="mb-4 p-3 bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-200 rounded-lg">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="mb-4">
                <label className="block text-gray-700 dark:text-gray-300 mb-2">
                  학생 *
                </label>
                <select
                  required
                  value={formData.student_id}
                  onChange={(e) =>
                    setFormData({ ...formData, student_id: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">학생 선택</option>
                  {students.map((student) => (
                    <option key={student.id} value={student.id}>
                      {student.class} - {student.name} ({student.student_number})
                    </option>
                  ))}
                </select>
              </div>

              <div className="mb-4">
                <label className="block text-gray-700 dark:text-gray-300 mb-2">
                  날짜 *
                </label>
                <input
                  type="date"
                  required
                  value={formData.date}
                  onChange={(e) =>
                    setFormData({ ...formData, date: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="mb-4">
                <label className="block text-gray-700 dark:text-gray-300 mb-2">
                  수업태도 *
                </label>
                <select
                  required
                  value={formData.attitude}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      attitude: e.target.value as AttitudeKey,
                    })
                  }
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {Object.entries(ATTITUDES).map(([key, label]) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mb-6">
                <label className="block text-gray-700 dark:text-gray-300 mb-2">
                  메모
                </label>
                <textarea
                  value={formData.comment}
                  onChange={(e) =>
                    setFormData({ ...formData, comment: e.target.value })
                  }
                  rows={3}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="상세 내용을 입력하세요..."
                />
              </div>

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                >
                  취소
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                >
                  {editingLog ? '수정' : '추가'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
