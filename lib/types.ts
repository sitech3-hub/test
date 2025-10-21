export interface Student {
  id: number
  name: string
  student_number: string
  class: string
  created_at: string
}

export interface Log {
  id: number
  student_id: number
  date: string
  attitude: 'excellent' | 'good' | 'average' | 'poor' | 'very_poor'
  comment?: string
  created_at: string
}

export interface LogWithStudent extends Log {
  student_name: string
  student_number: string
  student_class: string
}

export const ATTITUDES = {
  excellent: '매우 좋음',
  good: '좋음',
  average: '보통',
  poor: '나쁨',
  very_poor: '매우 나쁨',
} as const

export type AttitudeKey = keyof typeof ATTITUDES
