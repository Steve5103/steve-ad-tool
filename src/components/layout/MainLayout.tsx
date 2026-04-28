import { NavLink, Outlet } from 'react-router-dom'
import { Image, Eraser, LayoutGrid } from 'lucide-react'
import clsx from 'clsx'

const navItems = [
  { to: '/',       icon: Image,      label: '廣告首圖' },
  { to: '/bg',     icon: Eraser,     label: '換背景' },
  { to: '/detail', icon: LayoutGrid, label: '詳情圖' },
]

export default function MainLayout() {
  return (
    <div className="flex h-screen bg-gray-50">
      {/* 側邊欄 */}
      <aside className="w-48 bg-white border-r border-gray-200 flex flex-col">
        <div className="px-5 py-5 border-b border-gray-100">
          <h1 className="text-sm font-bold text-gray-800">Steve 廣告圖工具</h1>
          <p className="text-xs text-gray-400 mt-0.5">AI 素材生成</p>
        </div>
        <nav className="flex-1 p-2 flex flex-col gap-1">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                clsx(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors',
                  isActive
                    ? 'bg-blue-50 text-blue-600 font-medium'
                    : 'text-gray-600 hover:bg-gray-50'
                )
              }
            >
              <Icon size={16} />
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>

      {/* 主內容 */}
      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  )
}
