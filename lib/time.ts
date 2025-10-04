import type { TranscriptLine } from "@/app/state/app-state"

export function secondsToTimestamp(s: number): string {
  const total = Math.max(0, Math.floor(s))
  const m = Math.floor(total / 60)
  const sec = total % 60
  const mm = String(m).padStart(2, "0")
  const ss = String(sec).padStart(2, "0")
  return `${mm}:${ss}`
}

export function findActiveIndex(lines: TranscriptLine[], t: number): number {
  // Binary search by start/end
  let lo = 0
  let hi = lines.length - 1
  let res = -1
  while (lo <= hi) {
    const mid = (lo + hi) >> 1
    const L = lines[mid]
    if (t < L.start) {
      hi = mid - 1
    } else if (t >= L.end) {
      lo = mid + 1
    } else {
      res = mid
      break
    }
  }
  if (res !== -1) return res
  // If not in any interval, pick closest previous if time is after last line
  if (lines.length && t >= lines[lines.length - 1].end) return lines.length - 1
  return -1
}
