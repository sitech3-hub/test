import Link from 'next/link'

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-5xl font-bold text-center mb-4 text-gray-800 dark:text-white">
            교사 수업태도 일지
          </h1>
          <p className="text-xl text-center mb-12 text-gray-600 dark:text-gray-300">
            학생들의 수업태도를 체계적으로 기록하고 관리하세요
          </p>

          <div className="grid md:grid-cols-2 gap-6">
            <Link href="/students" className="block p-8 bg-white dark:bg-gray-800 rounded-xl shadow-lg hover:shadow-xl transition-shadow">
              <div className="text-4xl mb-4">👥</div>
              <h2 className="text-2xl font-semibold mb-2 text-gray-800 dark:text-white">학생 관리</h2>
              <p className="text-gray-600 dark:text-gray-300">학생 목록을 추가, 수정, 삭제하고 관리합니다</p>
            </Link>

            <Link href="/logs" className="block p-8 bg-white dark:bg-gray-800 rounded-xl shadow-lg hover:shadow-xl transition-shadow">
              <div className="text-4xl mb-4">📝</div>
              <h2 className="text-2xl font-semibold mb-2 text-gray-800 dark:text-white">수업태도 기록</h2>
              <p className="text-gray-600 dark:text-gray-300">날짜별로 학생들의 수업태도를 기록합니다</p>
            </Link>

            <Link href="/search" className="block p-8 bg-white dark:bg-gray-800 rounded-xl shadow-lg hover:shadow-xl transition-shadow">
              <div className="text-4xl mb-4">🔍</div>
              <h2 className="text-2xl font-semibold mb-2 text-gray-800 dark:text-white">검색 및 필터</h2>
              <p className="text-gray-600 dark:text-gray-300">학생, 날짜, 태도별로 기록을 검색합니다</p>
            </Link>

            <Link href="/reports" className="block p-8 bg-white dark:bg-gray-800 rounded-xl shadow-lg hover:shadow-xl transition-shadow">
              <div className="text-4xl mb-4">📊</div>
              <h2 className="text-2xl font-semibold mb-2 text-gray-800 dark:text-white">학생별 리포트</h2>
              <p className="text-gray-600 dark:text-gray-300">학생별 행동 패턴과 기록을 조회합니다</p>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
