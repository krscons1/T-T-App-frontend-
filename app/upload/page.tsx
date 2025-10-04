"use client"

import type React from "react"

import { useRouter } from "next/navigation"
import { useCallback, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useAppState } from "../state/app-state"

export default function UploadPage() {
  const { setVideo } = useAppState()
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement | null>(null)

  const handleFiles = useCallback(
    (files: FileList | null) => {
      setError(null)
      if (!files || files.length === 0) return
      const file = files[0]
      if (!file.type.startsWith("video/")) {
        setError("Please upload a valid video file.")
        return
      }
      // Create blob URL and persist in app state
      const src = URL.createObjectURL(file)
      setVideo(file, src)
      router.push("/viewer")
    },
    [router, setVideo],
  )

  const onDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault()
      handleFiles(e.dataTransfer.files)
    },
    [handleFiles],
  )

  const onDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
  }, [])

  return (
    <main className="min-h-dvh bg-background text-foreground">
      <section className="mx-auto max-w-3xl px-6 py-12">
        <Card>
          <CardHeader>
            <CardTitle>Upload your video</CardTitle>
            <CardDescription className="text-pretty">
              Supported types: mp4, mov, webm. We’ll generate a fake transcript and translation in the next step.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div
              onDrop={onDrop}
              onDragOver={onDragOver}
              className="border-2 border-dashed rounded-lg p-8 text-center bg-card text-card-foreground"
            >
              <p className="mb-4">Drag & drop your video here</p>
              <p className="text-sm text-muted-foreground mb-6">or</p>
              <div className="flex items-center justify-center gap-3">
                <input
                  ref={inputRef}
                  type="file"
                  accept="video/*"
                  className="sr-only"
                  onChange={(e) => handleFiles(e.target.files)}
                />
                <Button onClick={() => inputRef.current?.click()}>Choose a file</Button>
              </div>
              {error && <p className="mt-4 text-sm text-destructive">{error}</p>}
            </div>
          </CardContent>
        </Card>
      </section>
    </main>
  )
}
