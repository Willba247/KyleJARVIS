'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  Target,
  CalendarClock,
  BookOpen,
  Sparkles,
  Calendar,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const navItems = [
  { href: '/', label: 'Home', icon: LayoutDashboard },
  { href: '/goals', label: 'Goals', icon: Target },
  { href: '/deadlines', label: 'Deadlines', icon: CalendarClock },
  { href: '/diary', label: 'Diary', icon: BookOpen },
  { href: '/recommendations', label: 'AI', icon: Sparkles },
  { href: '/calendar', label: 'Calendar', icon: Calendar },
]

export function MobileNav(): JSX.Element {
  const pathname = usePathname()

  return (
    <nav
      className="md:hidden fixed bottom-0 left-0 right-0 border-t z-30"
      style={{
        backgroundColor: 'var(--color-surface)',
        borderColor: 'var(--color-border)',
      }}
    >
      <ul className="flex">
        {navItems.map(({ href, label, icon: Icon }) => {
          const isActive = href === '/' ? pathname === '/' : pathname.startsWith(href)
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                className={cn(
                  'flex flex-col items-center gap-0.5 py-2.5 text-[10px] font-medium transition-colors',
                  isActive ? 'text-accent' : 'text-text-muted'
                )}
              >
                <Icon size={18} />
                {label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
