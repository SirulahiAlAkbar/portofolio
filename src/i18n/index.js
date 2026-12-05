import { createContext, useContext, useMemo } from 'react'
import { site, sectionIds, projectsBase, skillsBase } from '../data/content'
import id from './locales/id'
import en from './locales/en'
import de from './locales/de'
import ja from './locales/ja'

export const LOCALES = { id, en, de, ja }

/** Urutan tombol di pemilih bahasa. */
export const LANGS = [
  { code: 'id', short: 'ID', name: 'Bahasa Indonesia' },
  { code: 'en', short: 'EN', name: 'English' },
  { code: 'de', short: 'DE', name: 'Deutsch' },
  { code: 'ja', short: 'JA', name: '日本語' },
]
export const DEFAULT_LANG = 'id'
const STORAGE_KEY = 'portfolio-lang'

/** Bahasa awal: pilihan tersimpan → bahasa browser → Bahasa Indonesia. */
export function detectLang() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved && LOCALES[saved]) return saved
  } catch {
    // localStorage bisa diblokir (mode privat) — lanjut ke bahasa browser
  }
  const prefs = typeof navigator !== 'undefined' ? navigator.languages || [navigator.language] : []
  for (const p of prefs) {
    const code = String(p || '').slice(0, 2).toLowerCase()
    if (LOCALES[code]) return code
  }
  return DEFAULT_LANG
}

export function saveLang(code) {
  try {
    localStorage.setItem(STORAGE_KEY, code)
  } catch {
    // tidak apa-apa kalau tidak tersimpan
  }
}

/** Isi {name}, {institution}, {cohort} di dalam teks bahasa. */
const fill = (text, vars) => text.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m))

/** Gabungkan data bersama (content.js) dengan teks satu bahasa. */
export function buildContent(lang) {
  const L = LOCALES[lang] || LOCALES[DEFAULT_LANG]
  const s = { ...site, ...L.site }
  const vars = { name: s.name, institution: s.institution, cohort: s.cohort }

  const projects = projectsBase.map((p) => ({ ...p, ...L.projects[p.id] }))
  const skills = skillsBase.map((b, i) => ({ ...b, ...L.skills[i] }))
  const tools = [...new Set(skills.flatMap((k) => k.items))]

  return {
    lang,
    meta: L.meta,
    site: s,
    sections: sectionIds.map((sid) => ({ id: sid, label: L.sections[sid] })),
    hero: L.hero,
    about: {
      ...L.about,
      body: L.about.body.map((b) => fill(b, vars)),
      portraitAlt: fill(L.about.portraitAlt, vars),
      stats: [
        { value: Number(site.cohort), suffix: '', label: L.about.statLabels[0] },
        { value: projects.length, suffix: '', label: L.about.statLabels[1] },
        { value: tools.length, suffix: '', label: L.about.statLabels[2] },
      ],
    },
    projects,
    skills,
    tools,
    ui: L.ui,
  }
}

export const LangContext = createContext({ lang: DEFAULT_LANG, setLang: () => {} })
export const useLang = () => useContext(LangContext)

/** Konten lengkap untuk bahasa yang sedang aktif. */
export function useContent() {
  const { lang } = useLang()
  return useMemo(() => buildContent(lang), [lang])
}
