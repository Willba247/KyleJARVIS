'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard,
  Target,
  CalendarClock,
  BookOpen,
  Sparkles,
  Calendar,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useUIStore } from '@/stores/ui.store'

const navItems = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/goals', label: 'Goals', icon: Target },
  { href: '/deadlines', label: 'Deadlines', icon: CalendarClock },
  { href: '/diary', label: 'Diary', icon: BookOpen },
  { href: '/recommendations', label: 'Recommendations', icon: Sparkles },
  { href: '/calendar', label: 'Calendar', icon: Calendar },
]

export function Sidebar(): JSX.Element {
  const pathname = usePathname()
  const sidebarOpen = useUIStore((s) => s.sidebarOpen)

  return (
    <AnimatePresence initial={false}>
      {sidebarOpen && (
        <motion.aside
          initial={{ width: 0, opacity: 0 }}
          animate={{ width: 240, opacity: 1 }}
          exit={{ width: 0, opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="flex h-screen flex-col overflow-hidden border-r"
          style={{
            backgroundColor: 'var(--color-surface)',
            borderColor: 'var(--color-border)',
            minWidth: 240,
          }}
        >
          <div className="flex h-14 items-center px-5 border-b" style={{ borderColor: 'var(--color-border)' }}>
            <span className="text-base font-semibold tracking-tight" style={{ color: 'var(--color-text-primary)' }}>
              JARVIS
            </span>
          </div>

          <nav className="flex-1 overflow-y-auto px-3 py-4">
            <ul className="space-y-0.5">
              {navItems.map(({ href, label, icon: Icon }) => {
                const isActive = href === '/' ? pathname === '/' : pathname.startsWith(href)
                return (
                  <li key={href}>
                    <Link
                      href={href}
                      className={cn(
                        'flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors',
                        isActive
                          ? 'text-accent bg-accent-subtle'
                          : 'text-text-secondary hover:text-text-primary hover:bg-surface-raised'
                      )}
                    >
                      <Icon size={16} />
                      {label}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </nav>
        </motion.aside>
      )}
    </AnimatePresence>
  )
}
