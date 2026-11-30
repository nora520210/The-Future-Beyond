export type PersonalKind = '她的表达' | '被观看的时刻' | '结构背景'
export type SocialKind = '回应' | '行动' | '仍在争议'

export interface PersonalEvent {
  id: string
  year: string
  kind: PersonalKind
  title: string
  description: string
  tags: string[]
}

export interface SocialEvent {
  id: string
  year: string
  kind: SocialKind
  title: string
  happened: string
  response: string
  unresolved: string
  relatedPersonalIds: string[]
}

export interface Connection { id: string; personalId: string; socialId: string; removed?: boolean }
