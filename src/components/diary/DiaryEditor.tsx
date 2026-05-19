'use client'

import { useEffect, useRef, useCallback, useState } from 'react'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Placeholder from '@tiptap/extension-placeholder'
import { Bold, Italic, List, ListOrdered, Heading2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useUpdateDiaryEntry } from '@/hooks/useDiary'
import type { DiaryEntry } from '@/types'

const DRAFT_KEY = (entryId: string | 'new'): string => `diary-draft-${entryId}`

function getPlainText(doc: Record<string, unknown>): string {
  try {
    const content = doc.content as { type: string; content?: { text?: string }[] }[] | undefined
    if (!content) return ''
    return content
      .flatMap((node) =>
        node.content?.map((child) => child.text ?? '') ?? (node.type === 'paragraph' ? [''] : [])
      )
      .join(' ')
      .trim()
  } catch {
    return ''
  }
}

interface DiaryEditorProps {
  entry: DiaryEntry | null
  onSave?: (content: Record<string, unknown>) => Promise<void>
}

export function DiaryEditor({ entry, onSave }: DiaryEditorProps): JSX.Element {
  const updateEntry = useUpdateDiaryEntry()
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const draftTimer = useRef<ReturnType<typeof setInterval> | null>(null)
  const [draftRestoreOffer, setDraftRestoreOffer] = useState(false)
  const entryIdRef = useRef<string | 'new'>(entry?.id ?? 'new')

  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({ placeholder: 'Write about your day…' }),
    ],
    content: entry?.content ?? {},
    editorProps: {
      attributes: {
        class: 'prose prose-invert max-w-none min-h-[240px] outline-none text-sm leading-relaxed',
      },
    },
    onUpdate: ({ editor: ed }) => {
      if (!entry?.id) return

      // DB auto-save: debounced 2s
      if (debounceTimer.current) clearTimeout(debounceTimer.current)
      debounceTimer.current = setTimeout(() => {
        void updateEntry.mutateAsync({
          id: entry.id,
          content: ed.getJSON() as Record<string, unknown>,
        })
      }, 2000)
    },
  })

  // Update editor content when entry changes
  useEffect(() => {
    if (!editor) return
    const newId = entry?.id ?? 'new'
    entryIdRef.current = newId

    // Check for localStorage draft on entry load
    const draftRaw = localStorage.getItem(DRAFT_KEY(newId))
    if (draftRaw) {
      setDraftRestoreOffer(true)
    } else {
      editor.commands.setContent(entry?.content ?? {})
      setDraftRestoreOffer(false)
    }
  // entry?.content intentionally excluded: we only want to sync on entry switch,
  // not on every intermediate auto-save write-back.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entry?.id, editor])

  // localStorage draft every 30s
  useEffect(() => {
    if (!editor) return
    draftTimer.current = setInterval(() => {
      const key = DRAFT_KEY(entryIdRef.current)
      localStorage.setItem(key, JSON.stringify(editor.getJSON()))
    }, 30000)
    return () => {
      if (draftTimer.current) clearInterval(draftTimer.current)
    }
  }, [editor])

  // Cleanup debounce on unmount
  useEffect(() => {
    return () => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current)
    }
  }, [])

  function restoreDraft(): void {
    if (!editor) return
    const draftRaw = localStorage.getItem(DRAFT_KEY(entryIdRef.current))
    if (draftRaw) {
      try {
        editor.commands.setContent(JSON.parse(draftRaw) as Record<string, unknown>)
      } catch {
        /* malformed draft — ignore */
      }
    }
    setDraftRestoreOffer(false)
  }

  function discardDraft(): void {
    localStorage.removeItem(DRAFT_KEY(entryIdRef.current))
    editor?.commands.setContent(entry?.content ?? {})
    setDraftRestoreOffer(false)
  }

  const handleSave = useCallback(async (): Promise<void> => {
    if (!editor || !onSave) return
    const content = editor.getJSON() as Record<string, unknown>
    await onSave(content)
    // Clear draft
    localStorage.removeItem(DRAFT_KEY(entryIdRef.current))
    // Fire-and-forget recommendation generation
    void fetch('/api/recommendations/generate', { method: 'POST' })
  }, [editor, onSave])

  if (!editor) return <div className="min-h-[240px]" />

  const toolbarBtn = (active: boolean): string =>
    cn(
      'rounded-md p-1.5 text-xs transition-colors',
      active
        ? 'bg-accent-subtle text-accent'
        : 'text-text-muted hover:text-text-primary hover:bg-surface-raised'
    )

  return (
    <div className="flex flex-col gap-3">
      {draftRestoreOffer && (
        <div
          className="flex items-center gap-3 rounded-lg border px-4 py-3 text-sm"
          style={{ backgroundColor: 'var(--color-accent-subtle)', borderColor: 'var(--color-border)' }}
        >
          <span style={{ color: 'var(--color-text-secondary)' }}>
            You have an unsaved draft for this entry.
          </span>
          <button
            onClick={restoreDraft}
            className="font-medium transition-colors"
            style={{ color: 'var(--color-accent)' }}
          >
            Restore
          </button>
          <button
            onClick={discardDraft}
            className="transition-colors"
            style={{ color: 'var(--color-text-muted)' }}
          >
            Discard
          </button>
        </div>
      )}

      {/* Toolbar */}
      <div
        className="flex items-center gap-0.5 rounded-lg border px-2 py-1.5"
        style={{ borderColor: 'var(--color-border)', backgroundColor: 'var(--color-surface-raised)' }}
      >
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={toolbarBtn(editor.isActive('bold'))}
          aria-label="Bold"
        >
          <Bold size={14} />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={toolbarBtn(editor.isActive('italic'))}
          aria-label="Italic"
        >
          <Italic size={14} />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={toolbarBtn(editor.isActive('bulletList'))}
          aria-label="Bullet list"
        >
          <List size={14} />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={toolbarBtn(editor.isActive('orderedList'))}
          aria-label="Numbered list"
        >
          <ListOrdered size={14} />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          className={toolbarBtn(editor.isActive('heading', { level: 2 }))}
          aria-label="Heading 2"
        >
          <Heading2 size={14} />
        </button>

        {updateEntry.isPending && (
          <span className="ml-auto text-xs" style={{ color: 'var(--color-text-muted)' }}>
            Saving…
          </span>
        )}
      </div>

      {/* Editor */}
      <div
        className="rounded-lg border px-4 py-3"
        style={{ borderColor: 'var(--color-border)', backgroundColor: 'var(--color-surface)' }}
      >
        <EditorContent editor={editor} />
      </div>

      {onSave && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => void handleSave()}
            className="rounded-lg px-4 py-2 text-sm font-medium text-black transition-colors hover:opacity-90"
            style={{ backgroundColor: 'var(--color-accent)' }}
          >
            Save Entry
          </button>
        </div>
      )}
    </div>
  )
}

export { getPlainText }
