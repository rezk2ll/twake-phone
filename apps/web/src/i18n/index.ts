import en from './en.json'
import fr from './fr.json'

export type Lang = 'fr' | 'en'
export type Key = keyof typeof fr

const DICTS: Record<Lang, Record<string, string>> = { fr, en }
const STORAGE_KEY = 'twakephone.lang'

export const LANGS: Lang[] = ['fr', 'en']

const isLang = (lang?: string | null): lang is Lang => LANGS.some(l => l === lang)

/** The person's choice, the language of the page that frames the app, the browser's, then French: the first deployments are French administrations. */
export const detectLang = (navigatorLang = typeof navigator === 'undefined' ? 'fr' : navigator.language, stored?: string | null, parent?: string | null): Lang => {
  if (isLang(stored)) return stored
  if (isLang(parent)) return parent
  return navigatorLang.toLowerCase().startsWith('en') ? 'en' : 'fr'
}

/** The page that frames the app says its language in the address of the frame (`?lang=fr`). */
export const readParentLang = (): string | null => (typeof window === 'undefined' ? null : new URLSearchParams(window.location.search).get('lang'))

export const readStoredLang = (): string | null => {
  try {
    return localStorage.getItem(STORAGE_KEY)
  } catch {
    return null
  }
}

export const storeLang = (lang: Lang) => {
  try {
    localStorage.setItem(STORAGE_KEY, lang)
  } catch {
    // Private mode or blocked storage: the choice lasts for the session only.
  }
}

/** Translates a key, substituting {name} placeholders. A missing key shows the key itself, never a blank. */
export const translate = (lang: Lang, key: Key, params: Record<string, string | number> = {}): string => {
  const text = DICTS[lang][key] ?? DICTS.fr[key] ?? key
  return text.replace(/\{(\w+)\}/g, (_, name: string) => (name in params ? String(params[name]) : `{${name}}`))
}
