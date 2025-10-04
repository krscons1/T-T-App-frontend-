"use client"

import { createContext, useCallback, useContext, useMemo, useRef, useState, useEffect } from "react"
import { sampleTamil, sampleEnglish } from "@/data/sample-transcripts"
import { findActiveIndex } from "@/lib/time"

export type TranscriptLine = {
  id: string
  start: number // seconds
  end: number // seconds
  speaker?: string
  text: string
}

type Status = "idle" | "upload-ready" | "generating" | "generated" | "translated"

type AppState = {
  videoSrc: string | null
  status: Status
  progress: number
  transcript: TranscriptLine[]
  originalTranscript: TranscriptLine[]
  translatedTranscript: TranscriptLine[]
  activeIndex: number
  currentTime: number
  setVideo: (file: File, src: string) => void
  setCurrentTime: (t: number) => void
  generateTranscript: () => void
  translateToEnglish: () => void
  seekTo: (time: number) => void
  registerVideoElement: (el: HTMLVideoElement | null) => void
}

const Ctx = createContext<AppState | null>(null)

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [videoSrc, setVideoSrc] = useState<string | null>(null)
  const [status, setStatus] = useState<Status>("idle")
  const [progress, setProgress] = useState(0)

  const [originalTranscript, setOriginalTranscript] = useState<TranscriptLine[]>([])
  const [translatedTranscript, setTranslatedTranscript] = useState<TranscriptLine[]>([])
  const [transcript, setTranscript] = useState<TranscriptLine[]>([])

  const [currentTime, setCurrentTimeRaw] = useState(0)
  const [activeIndex, setActiveIndex] = useState<number>(-1)

  const videoRef = useRef<HTMLVideoElement | null>(null)
  const prevUrlRef = useRef<string | null>(null)

  const setVideo = useCallback((file: File, src: string) => {
    // Revoke any previous url to free memory
    if (prevUrlRef.current) {
      URL.revokeObjectURL(prevUrlRef.current)
      prevUrlRef.current = null
    }
    prevUrlRef.current = src
    setVideoSrc(src)
    setStatus("upload-ready")
    setProgress(0)
    setOriginalTranscript([])
    setTranslatedTranscript([])
    setTranscript([])
    setCurrentTimeRaw(0)
    setActiveIndex(-1)
  }, [])

  const setCurrentTime = useCallback(
    (t: number) => {
      setCurrentTimeRaw(t)
      if (transcript.length > 0) {
        const idx = findActiveIndex(transcript, t)
        if (idx !== activeIndex) setActiveIndex(idx)
      }
    },
    [activeIndex, transcript],
  )

  const generateTranscript = useCallback(() => {
    if (status === "generating" || !videoSrc) return
    setStatus("generating")
    setProgress(0)

    const durationMs = 3500
    const started = performance.now()

    const tick = () => {
      const elapsed = performance.now() - started
      const pct = Math.min(100, Math.round((elapsed / durationMs) * 100))
      setProgress(pct)
      if (pct < 100) {
        requestAnimationFrame(tick)
      } else {
        // Load sample tamil
        setOriginalTranscript(sampleTamil)
        setTranscript(sampleTamil)
        setTranslatedTranscript(sampleEnglish)
        setStatus("generated")
        // Align active index to current time
        const idx = findActiveIndex(sampleTamil, currentTime)
        setActiveIndex(idx)
      }
    }
    requestAnimationFrame(tick)
  }, [currentTime, status, videoSrc])

  const translateToEnglish = useCallback(() => {
    if (status !== "generated" && status !== "translated") return
    setTranscript(translatedTranscript.length ? translatedTranscript : sampleEnglish)
    setStatus("translated")
    const base = translatedTranscript.length ? translatedTranscript : sampleEnglish
    const idx = findActiveIndex(base, currentTime)
    setActiveIndex(idx)
  }, [currentTime, status, translatedTranscript])

  const seekTo = useCallback(
    async (time: number) => {
      console.log('seekTo called with time:', time, 'videoRef.current:', videoRef.current);
      
      if (!videoRef.current) {
        console.log('No video element found!');
        return;
      }

      // Ensure time is within 0-300 seconds (5 minutes)
      const safeTime = Math.max(0, Math.min(time, 300));
      console.log('Safe time to seek:', safeTime);

      // Set the time immediately for better responsiveness
      videoRef.current.currentTime = safeTime;
      setCurrentTime(safeTime);

      // Force update the time in case the video is buffering
      const forceUpdateTime = () => {
        if (Math.abs(videoRef.current!.currentTime - safeTime) > 0.1) {
          videoRef.current!.currentTime = safeTime;
        }
      };

      // If video is not ready, wait for it to load
      if (videoRef.current.readyState < 2) {
        console.log('Video not ready, waiting for data...');
        
        const onCanPlay = () => {
          console.log('Video can play, seeking to:', safeTime);
          videoRef.current!.currentTime = safeTime;
          videoRef.current!.removeEventListener('canplay', onCanPlay);
        };

        const onLoadedData = () => {
          console.log('Video data loaded, seeking to:', safeTime);
          videoRef.current!.currentTime = safeTime;
          videoRef.current!.removeEventListener('loadeddata', onLoadedData);
        };

        videoRef.current.addEventListener('canplay', onCanPlay, { once: true });
        videoRef.current.addEventListener('loadeddata', onLoadedData, { once: true });
        
        // Force seek after a short delay as a fallback
        const timeoutId = setTimeout(() => {
          console.log('Fallback seek to:', safeTime);
          videoRef.current!.currentTime = safeTime;
        }, 500);

        return () => {
          clearTimeout(timeoutId);
          videoRef.current?.removeEventListener('canplay', onCanPlay);
          videoRef.current?.removeEventListener('loadeddata', onLoadedData);
        };
      }
    },
    [setCurrentTime]
  );

  const registerVideoElement = useCallback((el: HTMLVideoElement | null) => {
    console.log('registerVideoElement called with:', el)
    videoRef.current = el
  }, [])

  const value = useMemo<AppState>(
    () => ({
      videoSrc,
      status,
      progress,
      transcript,
      originalTranscript,
      translatedTranscript,
      activeIndex,
      currentTime,
      setVideo,
      setCurrentTime,
      generateTranscript,
      translateToEnglish,
      seekTo,
      registerVideoElement,
    }),
    [
      videoSrc,
      status,
      progress,
      transcript,
      originalTranscript,
      translatedTranscript,
      activeIndex,
      currentTime,
      setVideo,
      setCurrentTime,
      generateTranscript,
      translateToEnglish,
      seekTo,
      registerVideoElement,
    ],
  )

  return (
    <Ctx.Provider value={value}>
      {/* Attach a hidden video element reference sink if needed by other components */}
      {children}
      {/* Consumers will set the ref from the VideoPlayer via this function */}
      {/* <VideoRefBinder refObj={videoRef} /> */}
    </Ctx.Provider>
  )
}

function VideoRefBinder({ refObj }: { refObj: React.MutableRefObject<HTMLVideoElement | null> }) {
  // This component exists solely to allow VideoPlayer to register the element via a custom event.
  // Alternative: pass a setter through context; we’ll do that directly in VideoPlayer instead.
  return null
}

export function useAppState() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error("useAppState must be used within AppStateProvider")
  return ctx
}

// Helper for VideoPlayer to register ref on mount
export function useRegisterVideoRef() {
  const { seekTo, registerVideoElement } = useAppState()
  const videoRef = useRef<HTMLVideoElement | null>(null)
  
  useEffect(() => {
    if (videoRef.current) {
      registerVideoElement(videoRef.current)
      
      const handleCanPlay = () => {
        console.log('Video can play, readyState:', videoRef.current?.readyState)
      }
      
      videoRef.current.addEventListener('canplay', handleCanPlay)
      
      return () => {
        videoRef.current?.removeEventListener('canplay', handleCanPlay)
        registerVideoElement(null)
      }
    }
  }, [registerVideoElement])
  
  return { ref: videoRef, seekTo }
}
