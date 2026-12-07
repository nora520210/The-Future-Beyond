export type Chapter = 1 | 2 | 3 | 4 | 5

export type Placement =
  | 'china-about' | 'china-self' | 'joseon-about' | 'joseon-self' | 'japan-about' | 'japan-self'
  | 'publication' | 'personal' | 'media' | 'responses' | 'korea' | 'background' | 'international'

export interface ArchiveQuote {
  text: string
  translationKind: string
  translation: string
  attribution?: string
}

export interface ArchiveCard {
  id: string
  title: string
  chapter: Chapter
  placement: Placement
  date: string
  sortDate?: string
  actor: string
  archive: string
  body: string
  displaySections?: { label: string; text: string }[]
  source: string
  quote?: ArchiveQuote
  context?: { situation: string; actors: string; action: string }
}

export interface Relation {
  id: string
  from: string
  to: string
  type: string
  basis: string
  basisSource: { kind: 'document'; cardId: string } | { kind: 'chapter' }
}

export interface Connection {
  id: string
  personalId: string
  socialId: string
}
