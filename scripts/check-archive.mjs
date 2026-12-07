import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { events } from '../src/data/events.ts'
import { relations } from '../src/data/relations.ts'

const input = process.argv[2]
if (!input) {
  console.error('Usage (macOS): node --experimental-strip-types scripts/check-archive.mjs <event-cards.docx>')
  process.exit(1)
}

const manuscript = execFileSync('textutil', ['-convert', 'txt', '-stdout', input], { encoding: 'utf8' })
const transcriptions = JSON.parse(readFileSync(new URL('../docs/archive-transcriptions.json', import.meta.url), 'utf8'))
const block = /^([HMSKI]\d{2})[^\S\n]+([^\n]+)\n([^\n]+)\n([\s\S]*?)^关系与出处：([^\n]*?)\s+出处：([^\n]+)/gm
const original = new Map([...manuscript.matchAll(block)].map(([, id, title, metadata, content, note, source]) => {
  const [date, actor, archive] = metadata.split('｜')
  const lines = content.trimEnd().split('\n')
  const quote = lines[0].startsWith('原句：') ? lines.shift().match(/^原句：「(.+)」（(译|意译)：(.+)）$/) : null
  return [id, { title, date, actor, archive, body: lines.join('\n'), source, note, quote }]
}))

const placements = [
  [1, 'china-about', 'H01'], [1, 'china-self', 'H02'],
  [1, 'joseon-about', 'H03'], [1, 'joseon-self', 'H04'],
  [1, 'japan-about', 'H05'], [1, 'japan-self', 'H06', 'H07'],
  [2, 'publication', 'H08'],
  [3, 'personal', 'S01', 'S02', 'S03', 'S04'], [3, 'media', 'M01', 'M02'],
  [4, 'responses', 'M03', 'S05', 'S06', 'S07', 'S08', 'S09', 'S10'],
  [4, 'background', 'K01'], [4, 'korea', 'K02', 'K03', 'K04', 'K05', 'K06'],
  [5, 'international', 'I01', 'I02', 'I03', 'I04'],
]
const ids = new Set(events.map(card => card.id))
assert.equal(original.size, 31, 'Attachment contains 31 source cards')
assert.equal(events.length, 31, 'The website contains 31 cards')
assert.equal(ids.size, 31, 'Card IDs are unique')
for (const [chapter, placement, ...expected] of placements) {
  const actual = events.filter(card => card.chapter === chapter && card.placement === placement).map(card => card.id)
  assert.deepEqual(actual.sort(), expected.sort(), `Incorrect placement for ${placement}`)
}

for (const card of events) {
  const record = original.get(card.id)
  assert.ok(record, `${card.id} is missing from the attachment`)
  for (const key of ['title', 'date', 'actor', 'archive', 'source']) {
    assert.equal(card[key], record[key], `${card.id} ${key} differs from the attachment`)
  }
  assert.equal(transcriptions[card.id] ?? card.body, record.body, `${card.id} body differs from the attachment`)
  if (card.displaySections) {
    assert.equal(card.body, card.displaySections.map(section => section.text).join('\n'), `${card.id} public body`)
  }
  assert.equal(Boolean(card.quote), Boolean(record.quote), `${card.id} quote marking`)
  if (record.quote) {
    const [, sourceText, translationKind, translation] = record.quote
    const { text, translationKind: label, translation: translated, attribution } = card.quote
    assert.deepEqual([text, label, translated], [sourceText, translationKind, translation], `${card.id} quote`)
    if (attribution) {
      assert.ok(Object.values(record).some(value => typeof value === 'string' && value.includes(attribution)),
        `${card.id} attribution is missing from the source`)
    }
  }
  for (const section of card.displaySections ?? []) {
    assert.ok(record.body.includes(section.text), `${card.id} front-facing excerpt`)
  }
  for (const text of Object.values(card.context ?? {})) {
    assert.ok(record.body.includes(text) || record.actor.includes(text), `${card.id} fifth-chapter excerpt`)
  }
}

assert.deepEqual(events.filter(card => card.displaySections).map(card => card.id).sort(), ['K05', 'S10'])
assert.deepEqual(Object.keys(transcriptions).sort(), ['K05', 'S10'])
assert.equal(new Set(relations.map(relation => [relation.from, relation.to].sort().join('-'))).size, relations.length)
for (const relation of relations) {
  assert.ok(ids.has(relation.from) && ids.has(relation.to) && relation.from !== relation.to, relation.id)
  assert.ok(relation.type && relation.basis, `Missing type or basis: ${relation.id}`)
  if (relation.basisSource.kind === 'document') {
    const { cardId } = relation.basisSource
    const record = original.get(cardId)
    assert.ok(cardId === relation.from || cardId === relation.to, `Basis card is unrelated: ${relation.id}`)
    const other = cardId === relation.from ? relation.to : relation.from
    assert.ok(record.note.includes(other), `The attachment does not list the pairing: ${relation.id}`)
    assert.ok(record.body.includes(relation.basis) || record.note.includes(relation.basis),
      `Basis differs from the attachment: ${relation.id}`)
  }
}

for (const [id, record] of original) {
  for (const [other] of record.note.matchAll(/\b[HMSKI]\d{2}\b/g)) {
    // S03's optional merge into S04 is an editorial note. Both remain standalone.
    if (id === 'S03' && other === 'S04') continue
    assert.ok(relations.some(({ from, to }) => (from === id && to === other) || (from === other && to === id)),
      `Missing documented relation: ${id} and ${other}`)
  }
}

const quotes = events.filter(card => card.quote).length
const documented = relations.filter(relation => relation.basisSource.kind === 'document').length
console.log(`Verified ${events.length} cards, ${quotes} original quotations, ${documented} attachment relations and ${relations.length - documented} chapter comparisons.`)
