import type { Sentence, Word } from './content.generated'

interface ReadingPart {
  text: string
  lookup?: { id: string; word?: Word }
}

// Keep contractions, possessives and hyphenated words together. Punctuation and
// spacing between targets are emitted verbatim as ordinary text.
const wordPattern = /[\p{L}\p{N}][\p{L}\p{M}\p{N}]*(?:['’‑-][\p{L}\p{N}][\p{L}\p{M}\p{N}]*)*/gu

export function readingParts(sentence: Sentence): ReadingPart[] {
  const characters = Array.from(sentence.en)
  const parts: ReadingPart[] = []
  let characterOffset = 0

  function appendUnannotated(end: number) {
    const text = characters.slice(characterOffset, end).join('')
    let cursor = 0
    for (const match of text.matchAll(wordPattern)) {
      if (match.index > cursor) parts.push({ text: text.slice(cursor, match.index) })
      parts.push({
        text: match[0],
        lookup: { id: `${sentence.id}--text-${characterOffset}-${match.index}` },
      })
      cursor = match.index + match[0].length
    }
    if (cursor < text.length) parts.push({ text: text.slice(cursor) })
  }

  for (const word of sentence.words) {
    appendUnannotated(word.start)
    parts.push({
      text: characters.slice(word.start, word.end).join(''),
      lookup: { id: `${sentence.id}--entry-${word.id}`, word },
    })
    characterOffset = word.end
  }
  appendUnannotated(characters.length)
  return parts
}
