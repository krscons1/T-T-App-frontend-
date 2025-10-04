"use client"

import { useEffect, useMemo, useRef, useCallback } from "react"
import type { TranscriptLine } from "@/app/state/app-state"
import { secondsToTimestamp } from "@/lib/time"

type Word = {
  text: string
  start: number
  end: number
  isHighlighted: boolean
}

type Props = {
  transcript: TranscriptLine[]
  activeIndex: number
  currentTime: number
  onSelectLine?: (index: number) => void
  autoScroll?: boolean
}

export function TranscriptPanel({ 
  transcript, 
  activeIndex, 
  currentTime,
  onSelectLine, 
  autoScroll = true 
}: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const itemRefs = useRef<Map<string, HTMLDivElement>>(new Map())

  // Process words for word-level highlighting
  const processedTranscript = useMemo(() => {
    return transcript.map(line => {
      const words = line.text.split(' ').map((word, i, arr) => {
        // Distribute time evenly between words for this example
        const wordDuration = (line.end - line.start) / arr.length
        const start = line.start + (i * wordDuration)
        const end = (i === arr.length - 1) ? line.end : (start + wordDuration)
        
        return {
          text: word + (i < arr.length - 1 ? ' ' : ''), // Add space except after last word
          start,
          end,
          // Only highlight if autoScroll is enabled and time matches
          isHighlighted: autoScroll && currentTime >= start && currentTime < end
        }
      })
      
      return {
        ...line,
        words,
        // Only mark as active if autoScroll is enabled and time is within line's range
        isActive: autoScroll && line.start <= currentTime && line.end > currentTime
      }
    })
  }, [transcript, currentTime, autoScroll]) // Add autoScroll to dependencies

  // Maintain refs map per render
  const setItemRef = useCallback((id: string) => (el: HTMLDivElement | null) => {
    if (el) itemRefs.current.set(id, el)
    else itemRefs.current.delete(id)
  }, [])

  // Auto-scroll to active line
  useEffect(() => {
    // Completely disable all scrolling logic if autoScroll is false
    if (autoScroll === false) {
      return;
    }
    
    // Early return if no active line
    if (activeIndex < 0) return;
    
    const line = transcript[activeIndex];
    if (!line) return;
    
    // Only proceed if the current time is within this line's time range
    if (currentTime < line.start || currentTime > line.end) return;
    
    const scrollToActiveLine = () => {
      const el = itemRefs.current.get(line.id);
      const container = containerRef.current;
      if (!el || !container) return;

      const elRect = el.getBoundingClientRect();
      const containerRect = container.getBoundingClientRect();
      
      // Check if the element is not fully visible in the container
      const isFullyVisible = (
        elRect.top >= containerRect.top && 
        elRect.bottom <= containerRect.bottom
      );
      
      // Only scroll if not fully visible
      if (!isFullyVisible) {
        el.scrollIntoView({ 
          block: 'center', 
          behavior: 'smooth' 
        });
      }
    };
    
    // Use a small timeout to ensure the DOM is updated
    const timer = setTimeout(scrollToActiveLine, 50);
    return () => clearTimeout(timer);
  }, [activeIndex, transcript, autoScroll, currentTime]);

  return (
    <div ref={containerRef} className="max-h-[70dvh] overflow-auto">
      <ul role="list" className="divide-y">
        {processedTranscript.map((line, i) => {
          const isActive = line.isActive
          const isHighlightedLine = activeIndex === i
          
          return (
            <li 
              key={line.id}
              className={[
                'transition-all duration-200',
                isActive ? 'bg-blue-50 dark:bg-blue-900/30' : 'bg-background',
                isHighlightedLine ? 'ring-2 ring-blue-400' : ''
              ].join(' ')}
            >
              <div
                ref={setItemRef(line.id)}
                role="button"
                tabIndex={0}
                aria-pressed={isActive}
                className={[
                  "w-full px-4 py-3 cursor-pointer outline-none",
                  isActive ? "bg-blue-50 dark:bg-blue-900/30" : "hover:bg-accent/50",
                ].join(" ")}
                onClick={() => onSelectLine?.(i)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault()
                    onSelectLine?.(i)
                  }
                }}
              >
                <div className="flex items-center gap-2 text-xs mb-1">
                  <span className={[
                    "font-mono px-1.5 py-0.5 rounded",
                    isActive 
                      ? "bg-blue-100 text-blue-800 dark:bg-blue-800/50 dark:text-blue-200" 
                      : "bg-muted text-muted-foreground"
                  ].join(" ")}>
                    {secondsToTimestamp(line.start)}
                  </span>
                  {line.speaker && (
                    <span className="font-medium text-blue-600 dark:text-blue-300">
                      {line.speaker}:
                    </span>
                  )}
                </div>
                <div className="text-sm leading-relaxed break-words">
                  {line.words.map((word, wordIndex) => (
                    <span 
                      key={wordIndex}
                      className={[
                        'transition-colors duration-200',
                        word.isHighlighted 
                          ? 'bg-sky-400/90 text-white font-medium px-1 py-0.5 rounded' 
                          : 'text-foreground/90',
                        'inline-block',
                        word.isHighlighted ? 'animate-pulse' : ''
                      ].join(' ')}
                    >
                      {word.text}
                    </span>
                  ))}
                </div>
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
