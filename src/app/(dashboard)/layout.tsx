'use client'

import { useEffect } from 'react'
import { Sidebar } from '@/components/layout/Sidebar'
import { TopBar } from '@/components/layout/TopBar'
import { MobileNav } from '@/components/layout/MobileNav'
import { useUIStore } from '@/stores/ui.store'

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}): JSX.Element {
  const setSidebarOpen = useUIStore((s) => s.setSidebarOpen)

  // Close sidebar by default on mobile
  useEffect(() => {
    if (window.innerWidth < 768) {
      setSidebarOpen(false)
    }
  }, [setSidebarOpen])

  return (
    <div className="flex h-screen overflow-hidden" style={{ backgroundColor: 'var(--color-bg)' }}>
      {/* Sidebar — hidden on mobile via md: breakpoint in its own component */}
      <div className="hidden md:block">
        <Sidebar />
      </div>
      <div className="flex flex-1 flex-col overflow-hidden min-w-0">
        <TopBar />
        <main className="flex-1 overflow-y-auto p-4 md:p-6 pb-20 md:pb-6">
          {children}
        </main>
        {/* Bottom nav — visible on mobile only */}
        <MobileNav />
      </div>
    </div>
  )
}
