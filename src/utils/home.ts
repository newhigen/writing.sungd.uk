export function isoDate(date: Date) {
  return date.toISOString().slice(0, 10)
}

/** 화면에 적는 날짜. 한 자리 달과 날에 0을 붙이지 않는다: 2026.9.5 */
export function dotDate(date: Date) {
  return `${dotMonth(date)}.${date.getUTCDate()}`
}

export function dotMonth(date: Date) {
  return `${date.getUTCFullYear()}.${date.getUTCMonth() + 1}`
}
