'use client'

import { Menu, LogOut } from 'lucide-react'
import { getSupabaseBrowserClient } from '@/lib/supabase/client'
import { useUIStore } from '@/stores/ui.store'
import { useRouter } from 'next/navigation'

interface TopBarProps {
  title?: string
}

export function TopBar({ title }: TopBarProps): JSX.Element {
  const toggleSidebar = useUIStore((s) => s.toggleSidebar)
  const router = useRouter()

  async function handleLogout(): Promise<void> {
    const supabase = getSupabaseBrowserClient()
    await supabase.auth.signOut()
    router.push('/login')
  }

  return (
    <header
      className="flex h-14 items-center justify-between border-b px-5"
      style={{
        backgroundColor: 'var(--color-surface)',
        borderColor: 'var(--color-border)',
      }}
    >
      <div className="flex items-center gap-3">
        <button
          onClick={toggleSidebar}
          className="rounded-md p-1.5 transition-colors"
          style={{ color: 'var(--color-text-muted)' }}
          aria-label="Toggle sidebar"
        >
          <Menu size={18} />
        </button>
        {title && (
          <h1 className="text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>
            {title}
          </h1>
        )}
      </div>

      <button
        onClick={handleLogout}
        className="flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs transition-colors"
        style={{ color: 'var(--color-text-secondary)' }}
        aria-label="Log out"
      >
        <LogOut size={14} />
        Log out
      </button>
    </header>
  )
}
