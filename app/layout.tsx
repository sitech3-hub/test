import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: '교사 수업태도 일지',
  description: '학생들의 수업태도를 기록하고 관리하는 시스템',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ko">
      <body className="antialiased">{children}</body>
    </html>
  )
}
