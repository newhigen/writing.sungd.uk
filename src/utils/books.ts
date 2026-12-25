import fs from 'node:fs'
import path from 'node:path'

export type BookFormat = 'audio' | 'ebook' | 'paper'

export interface Book {
  title: string
  englishTitle: string
  year: number
  month: number
  pages: number | null
  format: BookFormat
}

export interface YearGroup {
  year: number
  books: Book[]
  total: number
}

function parseCSV(csv: string): Book[] {
  const [, ...rows] = csv.trim().split('\n')
  return rows
    .filter((line) => line.trim())
    .map((line) => {
      const cols = line.split(',')
      const title = (cols[0] ?? '').replace(/^"|"$/g, '').trim()
      const englishTitle = (cols[1] ?? '').replace(/^"|"$/g, '').trim()
      const year = parseInt(cols[2] ?? '', 10)
      const month = parseInt(cols[3] ?? '', 10)
      const pages = parseInt(cols[4] ?? '', 10) || null
      // 읽은 방식. 비어 있으면 종이책
      const raw = (cols[7] ?? '').trim()
      const format: BookFormat = raw === 'audio' || raw === 'ebook' ? raw : 'paper'
      return { title, englishTitle, year, month, pages, format }
    })
    .filter((b) => (b.title || b.englishTitle) && b.year && b.month)
}

export function loadBooks(): Book[] {
  const csvPath = path.resolve('./src/data/books.csv')
  const csv = fs.readFileSync(csvPath, 'utf-8')
  // 같은 달 안에서는 books.csv 에 적힌 순서(늦게 읽은 책이 위)를 지킨다
  return parseCSV(csv).sort((a, b) => b.year - a.year || b.month - a.month)
}

export function getBooksByYear(books: Book[]): YearGroup[] {
  const map = new Map<number, Book[]>()
  for (const book of books) {
    const list = map.get(book.year) ?? []
    list.push(book)
    map.set(book.year, list)
  }

  return Array.from(map.entries())
    .sort(([a], [b]) => b - a)
    .map(([year, books]) => ({
      year,
      books: books.sort((a, b) => b.month - a.month),
      total: books.length
    }))
}

export function intensityLevel(count: number): number {
  return Math.min(count, 5)
}
