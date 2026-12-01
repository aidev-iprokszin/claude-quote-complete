import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

import type { Terms } from '../types'

// The `inline code` spans of Claude's replies (drawn blue), newest first.
const terms = atom({ plugin: 'quote-complete', key: 'terms' } as const, [] as Terms)

const MAX_TERMS = 500
const MIN_TYPED = 2
// Characters a person may type before the term itself: `foo, "foo, (foo.
const LEADING = /^[`"'([{<]+/

/** The inline code spans of a reply, in order, fenced blocks left out. */
export function extractTerms(markdown: string): string[] {
  const prose = markdown.replace(/^ {0,3}(```|~~~)[\s\S]*?^ {0,3}\1[^\n]*$/gm, '')
  const found: string[] = []
  for (const m of prose.matchAll(/(?<!`)`([^`\n]+)`(?!`)/g)) {
    const term = (m[1] ?? '').trim()
    if (term.length > MIN_TYPED) found.push(term)
  }
  return found
}

/** Newest reply's terms first, each once, capped. */
export function mergeTerms(old: readonly string[], fresh: readonly string[]): string[] {
  const out: string[] = []
  const seen = new Set<string>()
  for (const t of [...fresh, ...old]) {
    if (!seen.has(t)) {
      seen.add(t)
      out.push(t)
    }
  }
  return out.slice(0, MAX_TERMS)
}

export type Guess = { start: number; end: number; term: string; typed: string }

/**
 * The term to propose for the word ending at `cursor`: the newest term the
 * typed word is a case-insensitive prefix of. None mid-word, for an @ mention
 * or a slash command, or below MIN_TYPED characters.
 */
export function guess(text: string, cursor: number, list: readonly string[]): Guess | null {
  const after = text.slice(cursor)
  if (after.length > 0 && !/^\s/.test(after)) return null
  const before = text.slice(0, cursor)
  const raw = /\S*$/.exec(before)![0]
  const lead = LEADING.exec(raw)?.[0].length ?? 0
  const typed = raw.slice(lead)
  const start = cursor - typed.length
  if (typed.length < MIN_TYPED) return null
  if (raw.startsWith('@')) return null
  if (raw.startsWith('/') && before.trimStart() === raw) return null
  const low = typed.toLowerCase()
  const term = list.find(t => t.length > typed.length && t.toLowerCase().startsWith(low))
  return term ? { start, end: cursor, term, typed } : null
}

export const register: Register = on => {
  // What the box shows now: the draft it was guessed on and the guess.
  let shown: { text: string; cursor: number; guess: Guess } | null = null

  on('turn.complete', async ($, e, next) => {
    if (e.agentId === undefined && e.answer) {
      const fresh = extractTerms(e.answer)
      if (fresh.length > 0) await update($, terms, old => mergeTerms(old, fresh))
    }
    return next(e)
  })

  on('prompt.edit', async ($, e, next) => {
    const r = await next(e)
    shown = null
    const g = guess(r.text, r.cursor, await read($, terms))
    if (!g) return r
    shown = { text: r.text, cursor: r.cursor, guess: g }
    const ghost = { start: r.cursor, end: r.cursor, virtualText: g.term.slice(g.typed.length), dimColor: true }
    return { ...r, decorations: [...(r.decorations ?? []), ghost] }
  })

  on('prompt.change', ($, e, next) => {
    shown = null
    return next(e)
  })

  on('ui.key', { component: 'Prompt', key: ['tab'] }, async ($, e, next) => {
    const s = shown
    if (!s || e.shift || e.ctrl || e.meta) return next(e)
    const box = await $.prompt.read()
    if (box.text !== s.text || box.cursor !== s.cursor) return next(e)
    const { start, end, term } = s.guess
    shown = null
    const filled = await $.prompt.fill({
      text: s.text.slice(0, start) + term + s.text.slice(end),
      mode: 'replace',
      cursor: start + term.length,
    })
    return filled.isFilled ? {} : next(e)
  })
}
