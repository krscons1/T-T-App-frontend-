"use client"

import { useEffect, useRef, useState } from "react"
import { useAppState, useRegisterVideoRef } from "@/app/state/app-state"
import { Button } from "./ui/button"
import { Slider } from "./ui/slider"
import {
  Play,
  Pause,
  StepForward,
  StepBack,
  Volume2,
  VolumeX,
  Maximize2,
  Minimize2,
} from "lucide-react"

type PlaybackRate = 0.25 | 0.5 | 1 | 1.5 | 2

const PLAYBACK_RATES: { value: PlaybackRate; label: string }[] = [
  { value: 0.25, label: "0.25x" },
  { value: 0.5, label: "0.5x" },
  { value: 1, label: "1x" },
  { value: 1.5, label: "1.5x" },
  { value: 2, label: "2x" },
]

type Props = {
  src: string | null
  onTimeUpdate?: (t: number) => void
  className?: string
}

export function VideoPlayer({ src, onTimeUpdate, className = "" }: Props) {
  const { ref: videoRef, seekTo } = useRegisterVideoRef()
  const rafRef = useRef<number | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [volume, setVolume] = useState(1)
  const [playbackRate, setPlaybackRate] = useState<PlaybackRate>(1)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [isVideoReady, setIsVideoReady] = useState(false)
  const { registerVideoElement } = useAppState()

  // Register video element with app state
  useEffect(() => {
    registerVideoElement(videoRef.current)
    return () => registerVideoElement(null)
  }, [registerVideoElement])

  // Handle time updates
  useEffect(() => {
    const v = videoRef.current
    if (!v) return

    const handleTime = () => {
      onTimeUpdate?.(v.currentTime)
    }

    const onTimeUpdateNative = () => {
      if (rafRef.current) return
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = null
        handleTime()
      })
    }

    const onSeeked = () => {
      console.log('Seeked to:', v.currentTime)
      handleTime()
    }
    
    const onCanPlay = () => {
      console.log('Video can play, readyState:', v.readyState)
      setIsVideoReady(true)
    }
    
    const onWaiting = () => {
      console.log('Video waiting for data...')
      setIsVideoReady(false)
    }

    v.addEventListener("timeupdate", onTimeUpdateNative)
    v.addEventListener("seeked", onSeeked)
    v.addEventListener("canplay", onCanPlay)
    v.addEventListener("waiting", onWaiting)
    v.addEventListener("play", () => setIsPlaying(true))
    v.addEventListener("pause", () => setIsPlaying(false))

    return () => {
      v.removeEventListener("timeupdate", onTimeUpdateNative)
      v.removeEventListener("seeked", onSeeked)
      v.removeEventListener("canplay", onCanPlay)
      v.removeEventListener("waiting", onWaiting)
      v.removeEventListener("play", () => setIsPlaying(true))
      v.removeEventListener("pause", () => setIsPlaying(false))
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [onTimeUpdate])

  // Handle volume changes
  useEffect(() => {
    if (!videoRef.current) return
    videoRef.current.volume = isMuted ? 0 : volume
  }, [volume, isMuted])

  // Handle playback rate changes
  useEffect(() => {
    if (!videoRef.current) return
    videoRef.current.playbackRate = playbackRate
  }, [playbackRate])

  const togglePlay = () => {
    if (!videoRef.current) return
    if (isPlaying) {
      videoRef.current.pause()
    } else {
      videoRef.current.play().catch(console.error)
    }
  }

  const skip = (seconds: number) => {
    if (!videoRef.current) return
    seekTo(videoRef.current.currentTime + seconds)
  }

  const toggleMute = () => {
    setIsMuted(!isMuted)
  }

  const toggleFullscreen = () => {
    if (!videoRef.current) return
    
    if (!document.fullscreenElement) {
      videoRef.current.requestFullscreen()
      setIsFullscreen(true)
    } else {
      document.exitFullscreen()
      setIsFullscreen(false)
    }
  }

  return (
    <div className={`relative w-full bg-black rounded-lg overflow-hidden ${className}`}>
      <video
        ref={videoRef}
        src={src || undefined}
        className="w-full aspect-video bg-black"
        controls={false}
        onClick={togglePlay}
      />
      
      {/* Custom Controls */}
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4 pt-8">
        {/* Progress Bar */}
        <div className="w-full h-1 bg-gray-700 mb-4 rounded-full overflow-hidden">
          <div 
            className="h-full bg-blue-500" 
            style={{
              width: videoRef.current ? `${(videoRef.current.currentTime / (videoRef.current?.duration || 1)) * 100}%` : '0%'
            }}
          />
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            {/* Play/Pause Button */}
            <Button
              variant="ghost"
              size="icon"
              onClick={togglePlay}
              className="text-white hover:bg-white/20"
              aria-label={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? (
                <Pause className="w-5 h-5" />
              ) : (
                <Play className="w-5 h-5" />
              )}
            </Button>

            {/* Skip Backward */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => skip(-5)}
              className="text-white hover:bg-white/20"
              aria-label="Skip backward 5 seconds"
            >
              <StepBack className="w-5 h-5" />
            </Button>

            {/* Skip Forward */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => skip(5)}
              className="text-white hover:bg-white/20"
              aria-label="Skip forward 5 seconds"
            >
              <StepForward className="w-5 h-5" />
            </Button>

            {/* Volume Controls */}
            <div className="flex items-center ml-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={toggleMute}
                className="text-white hover:bg-white/20"
                aria-label={isMuted ? 'Unmute' : 'Mute'}
              >
                {isMuted || volume === 0 ? (
                  <VolumeX className="w-5 h-5" />
                ) : (
                  <Volume2 className="w-5 h-5" />
                )}
              </Button>
              <Slider
                value={[volume * 100]}
                onValueChange={([value]) => setVolume(value / 100)}
                min={0}
                max={100}
                step={1}
                className="w-20 ml-2"
                aria-label="Volume control"
              />
            </div>
          </div>

          <div className="flex items-center space-x-2">
            {/* Playback Rate */}
            <select
              value={playbackRate}
              onChange={(e) => setPlaybackRate(Number(e.target.value) as PlaybackRate)}
              className="bg-black/50 text-white text-sm rounded px-2 py-1 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
              aria-label="Playback speed"
            >
              {PLAYBACK_RATES.map((rate) => (
                <option key={rate.value} value={rate.value}>
                  {rate.label}
                </option>
              ))}
            </select>

            {/* Fullscreen Toggle */}
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleFullscreen}
              className="text-white hover:bg-white/20"
              aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
            >
              {isFullscreen ? (
                <Minimize2 className="w-5 h-5" />
              ) : (
                <Maximize2 className="w-5 h-5" />
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
