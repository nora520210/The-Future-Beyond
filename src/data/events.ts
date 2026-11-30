import type { PersonalEvent, SocialEvent } from '../types'

// 所有内容均为虚构的示例素材。研究团队可在此文件直接替换为经过核实的史料。
export const personalEvents: PersonalEvent[] = [
  { id: 'p1', year: '20XX', kind: '她的表达', title: '【占位：一次公开表达】', description: '【待替换：经核实的创作、访谈或公开表达摘要。】', tags: ['女性表达', '身体自主'] },
  { id: 'p2', year: '20XX', kind: '被观看的时刻', title: '【占位：一次被观看的时刻】', description: '【待替换：关于媒体凝视或公众评价的史料摘要。】', tags: ['媒体凝视', '身体自主'] },
  { id: 'p3', year: '20XX', kind: '她的表达', title: '【占位：一份创作片段】', description: '【待替换：作品、笔记或创作计划的简短说明。】', tags: ['女性表达', '娱乐产业'] },
  { id: 'p4', year: '20XX', kind: '结构背景', title: '【占位：职业环境中的结构压力】', description: '【待替换：与当时环境相关的背景材料。】', tags: ['娱乐产业', '性别化审视'] },
  { id: 'p5', year: '20XX', kind: '被观看的时刻', title: '【占位：网络讨论扩散】', description: '【待替换：经过编辑处理的网络舆论背景。】', tags: ['恶意评论', '平台责任'] },
  { id: 'p6', year: '20XX', kind: '她的表达', title: '【占位：关于边界的说明】', description: '【待替换：当事人表达中与边界或自由相关的材料。】', tags: ['女性表达', '媒体凝视'] },
  { id: 'p7', year: '20XX', kind: '结构背景', title: '【占位：机构与平台的缺席】', description: '【待替换：与支持机制、处理流程相关的背景。】', tags: ['平台责任', '娱乐产业'] },
  { id: 'p8', year: '20XX', kind: '被观看的时刻', title: '【占位：时间线终点前的讨论】', description: '【待替换：需要被谨慎呈现的最后一段公开语境。】', tags: ['恶意评论', '性别化审视'] }
]

export const socialEvents: SocialEvent[] = [
  { id: 's1', year: '后来', kind: '回应', title: '【占位：公共反思】', happened: '【待替换：发生了什么。】', response: '【待替换：它试图回应什么。】', unresolved: '【待替换：仍未解决的问题。】', relatedPersonalIds: ['p2', 'p8'] },
  { id: 's2', year: '后来', kind: '回应', title: '【占位：重新阅读与讨论】', happened: '【待替换：发生了什么。】', response: '【待替换：它试图回应什么。】', unresolved: '【待替换：仍未解决的问题。】', relatedPersonalIds: ['p1', 'p3', 'p6'] },
  { id: 's3', year: '后来', kind: '行动', title: '【占位：平台治理措施】', happened: '【待替换：发生了什么。】', response: '【待替换：它试图回应什么。】', unresolved: '【待替换：仍未解决的问题。】', relatedPersonalIds: ['p5', 'p7'] },
  { id: 's4', year: '后来', kind: '行动', title: '【占位：媒体规范】', happened: '【待替换：发生了什么。】', response: '【待替换：它试图回应什么。】', unresolved: '【待替换：仍未解决的问题。】', relatedPersonalIds: ['p2', 'p4'] },
  { id: 's5', year: '后来', kind: '行动', title: '【占位：行业倡议】', happened: '【待替换：发生了什么。】', response: '【待替换：它试图回应什么。】', unresolved: '【待替换：仍未解决的问题。】', relatedPersonalIds: ['p4', 'p6', 'p7'] },
  { id: 's6', year: '今天', kind: '仍在争议', title: '【占位：类似问题重现】', happened: '【待替换：发生了什么。】', response: '【待替换：它试图回应什么。】', unresolved: '【待替换：仍未解决的问题。】', relatedPersonalIds: ['p2', 'p8'] },
  { id: 's7', year: '今天', kind: '仍在争议', title: '【占位：实施不足】', happened: '【待替换：发生了什么。】', response: '【待替换：它试图回应什么。】', unresolved: '【待替换：仍未解决的问题。】', relatedPersonalIds: ['p5', 'p7'] },
  { id: 's8', year: '今天', kind: '仍在争议', title: '【占位：仍在持续的审视】', happened: '【待替换：发生了什么。】', response: '【待替换：它试图回应什么。】', unresolved: '【待替换：仍未解决的问题。】', relatedPersonalIds: ['p1', 'p3', 'p6', 'p8'] }
]
