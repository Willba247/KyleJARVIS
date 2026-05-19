'use client'

import { useState } from 'react'
import { format } from 'date-fns'
import { ArrowLeft, BookOpen, Plus, Trash2 } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import { DiaryEntryCard } from '@/components/diary/DiaryEntryCard'
import { DiaryEditor } from '@/components/diary/DiaryEditor'
import { MoodPicker } from '@/components/diary/MoodPicker'
import { TagInput } from '@/components/diary/TagInput'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { Skeleton } from '@/components/ui/Skeleton'
import { fadeUp } from '@/lib/animation'
import {
  useDiaryEntries,
  useCreateDiaryEntry,
  useUpdateDiaryEntry,
  useDeleteDiaryEntry,
} from '@/hooks/useDiary'
import type { DiaryEntry, MoodLevel } from '@/types'

function LeftPaneSkeleton(): JSX.Element {
  return (
    <div className="space-y-2 p-3">
      {Array.from({ length: 5 }).map((_, i) => (
        <Skeleton key={i} className="h-20 w-full" />
      ))}
    </div>
  )
}

function RightPaneSkeleton(): JSX.Element {
  return (
    <div className="p-6 space-y-4">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-64 w-full" />
    </div>
  )
}

function EmptyRightPane({ onNew }: { onNew: () => void }): JSX.Element {
  return (
    <div className="flex flex-col items-center justify-center h-full py-16 text-center">
      <div
        className="mb-4 flex h-12 w-12 items-center justify-center rounded-full"
        style={{ backgroundColor: 'var(--color-surface-raised)' }}
      >
        <BookOpen size={22} style={{ color: 'var(--color-text-muted)' }} />
      </div>
      <h3 className="mb-1 text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>
        Select an entry or start a new one
      </h3>
      <p className="mb-4 max-w-xs text-sm" style={{ color: 'var(--color-text-secondary)' }}>
        Your diary is a space to reflect on your training journey.
      </p>
      <Button variant="ghost" size="sm" onClick={onNew}>
        <Plus size={14} />
        New Entry
      </Button>
    </div>
  )
}

export default function DiaryPage(): JSX.Element {
  const { data: entries, isLoading } = useDiaryEntries()
  const createEntry = useCreateDiaryEntry()
  const updateEntry = useUpdateDiaryEntry()
  const deleteEntry = useDeleteDiaryEntry()

  const [selectedEntry, setSelectedEntry] = useState<DiaryEntry | null>(null)
  const [mood, setMood] = useState<MoodLevel | null>(null)
  const [tags, setTags] = useState<string[]>([])
  const [deletingEntry, setDeletingEntry] = useState<DiaryEntry | null>(null)
  const [createError, setCreateError] = useState<string | null>(null)
  const [mobileShowEditor, setMobileShowEditor] = useState(false)

  const allTags = Array.from(new Set((entries ?? []).flatMap((e) => e.tags)))

  function openEntry(entry: DiaryEntry): void {
    setSelectedEntry(entry)
    setMood(entry.mood)
    setTags(entry.tags)
    setMobileShowEditor(true)
  }

  async function startNewEntry(): Promise<void> {
    setCreateError(null)
    try {
      const created = await createEntry.mutateAsync({ content: {}, mood: null, tags: [] })
      openEntry(created)
    } catch (err) {
      setCreateError(err instanceof Error ? err.message : 'Failed to create entry.')
    }
  }

  async function handleSave(content: Record<string, unknown>): Promise<void> {
    if (!selectedEntry) return
    await updateEntry.mutateAsync({ id: selectedEntry.id, content, mood, tags })
  }

  function handleMoodChange(newMood: MoodLevel): void {
    setMood(newMood)
    if (selectedEntry) {
      void updateEntry.mutateAsync({ id: selectedEntry.id, mood: newMood })
    }
  }

  function handleTagsChange(newTags: string[]): void {
    setTags(newTags)
    if (selectedEntry) {
      void updateEntry.mutateAsync({ id: selectedEntry.id, tags: newTags })
    }
  }

  async function handleDelete(): Promise<void> {
    if (!deletingEntry) return
    await deleteEntry.mutateAsync(deletingEntry.id)
    if (selectedEntry?.id === deletingEntry.id) {
      setSelectedEntry(null)
      setMobileShowEditor(false)
    }
    setDeletingEntry(null)
  }

  return (
    <>
      {/* Split-pane container — fills the main content area */}
      <div className="flex h-full overflow-hidden -m-6">
        {/* Left pane: entry list, fixed 280px on md+ */}
        <div
          className={`flex flex-col border-r shrink-0 md:w-[280px] ${mobileShowEditor ? 'hidden md:flex' : 'flex w-full'}`}
          style={{
            borderColor: 'var(--color-border)',
            backgroundColor: 'var(--color-surface)',
          }}
        >
          <div className="flex flex-col h-full">
            {/* Header */}
            <div
              className="flex items-center justify-between border-b px-4 py-3 shrink-0"
              style={{ borderColor: 'var(--color-border)' }}
            >
              <span className="text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>
                Diary
              </span>
              <button
                onClick={() => void startNewEntry()}
                disabled={createEntry.isPending}
                className="flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors disabled:opacity-50 text-black"
                style={{ backgroundColor: 'var(--color-accent)' }}
              >
                <Plus size={12} />
                {createEntry.isPending ? 'Creating…' : 'New Entry'}
              </button>
            </div>

            {createError && (
              <p className="px-4 py-2 text-xs" style={{ color: 'var(--color-danger)' }}>
                {createError}
              </p>
            )}

            {/* Scrollable list */}
            <div className="flex-1 overflow-y-auto">
              {isLoading ? (
                <LeftPaneSkeleton />
              ) : (entries ?? []).length === 0 ? (
                <p className="px-4 py-6 text-center text-sm" style={{ color: 'var(--color-text-muted)' }}>
                  No entries yet.
                </p>
              ) : (
                <div className="space-y-1.5 p-3">
                  {(entries ?? []).map((entry) => (
                    <DiaryEntryCard
                      key={entry.id}
                      entry={entry}
                      selected={entry.id === selectedEntry?.id}
                      onClick={() => openEntry(entry)}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right pane: editor */}
        <div
          className={`flex-1 flex flex-col overflow-y-auto ${mobileShowEditor ? 'flex' : 'hidden md:flex'}`}
          style={{ backgroundColor: 'var(--color-bg)' }}
        >
          {/* Mobile: back button */}
          <div
            className="md:hidden border-b px-4 py-3 shrink-0"
            style={{ borderColor: 'var(--color-border)' }}
          >
            <button
              onClick={() => setMobileShowEditor(false)}
              className="flex items-center gap-1.5 text-sm"
              style={{ color: 'var(--color-text-muted)' }}
            >
              <ArrowLeft size={14} />
              All Entries
            </button>
          </div>

          {isLoading ? (
            <RightPaneSkeleton />
          ) : selectedEntry ? (
            <div className="p-6 space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold" style={{ color: 'var(--color-text-primary)' }}>
                  {format(new Date(selectedEntry.date + 'T12:00:00'), 'd MMMM yyyy')}
                </h2>
                <button
                  onClick={() => setDeletingEntry(selectedEntry)}
                  className="rounded-md p-1.5 text-text-muted transition-colors hover:text-danger"
                  aria-label="Delete entry"
                >
                  <Trash2 size={14} />
                </button>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium uppercase tracking-wide" style={{ color: 'var(--color-text-muted)' }}>
                  Mood
                </label>
                <MoodPicker value={mood} onChange={handleMoodChange} />
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={selectedEntry.id}
                  variants={fadeUp}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                >
                  <DiaryEditor entry={selectedEntry} onSave={handleSave} />
                </motion.div>
              </AnimatePresence>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium uppercase tracking-wide" style={{ color: 'var(--color-text-muted)' }}>
                  Tags
                </label>
                <TagInput value={tags} onChange={handleTagsChange} existingTags={allTags} />
              </div>
            </div>
          ) : (
            <EmptyRightPane onNew={() => void startNewEntry()} />
          )}
        </div>
      </div>

      {/* Delete confirm modal */}
      <Modal open={!!deletingEntry} onClose={() => setDeletingEntry(null)} title="Delete Entry">
        <p className="mb-5 text-sm" style={{ color: 'var(--color-text-secondary)' }}>
          This will permanently delete the entry for{' '}
          <strong style={{ color: 'var(--color-text-primary)' }}>
            {deletingEntry
              ? format(new Date(deletingEntry.date + 'T12:00:00'), 'd MMMM yyyy')
              : ''}
          </strong>
          .
        </p>
        <div className="flex justify-end gap-2">
          <Button variant="ghost" size="sm" onClick={() => setDeletingEntry(null)}>
            Cancel
          </Button>
          <Button
            variant="danger"
            size="sm"
            onClick={() => void handleDelete()}
            disabled={deleteEntry.isPending}
          >
            {deleteEntry.isPending ? 'Deleting…' : 'Delete Entry'}
          </Button>
        </div>
      </Modal>
    </>
  )
}
