"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import Link from "next/link"
import { useAppState } from "../state/app-state"
import { VideoPlayer } from "@/components/video-player"
import { TranscriptPanel } from "@/components/transcript-panel"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { useState, useEffect } from "react"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"

export default function ViewerPage() {
  const {
    videoSrc,
    status,
    progress,
    transcript,
    activeIndex,
    setCurrentTime,
    generateTranscript,
    translateToEnglish,
    seekTo,
    originalTranscript,
    translatedTranscript,
    currentTime,
  } = useAppState()

  const [tab, setTab] = useState<"transcript" | "translation">("transcript")
  const [autoScroll, setAutoScroll] = useState(true)

  useEffect(() => {
    if (status === "translated") {
      setTab("translation")
    }
  }, [status])

  if (!videoSrc) {
    return (
      <main className="min-h-dvh bg-background text-foreground">
        <section className="mx-auto max-w-3xl px-6 py-16 text-center">
          <h2 className="text-2xl font-semibold mb-4">No video loaded</h2>
          <p className="text-muted-foreground mb-6">Please upload a video first.</p>
          <Button asChild>
            <Link href="/upload">Go to Upload</Link>
          </Button>
        </section>
      </main>
    )
  }

  const canTranslate = status === "generated" || status === "translated"

  return (
    <main className="min-h-dvh bg-background text-foreground">
      <section className="mx-auto max-w-6xl px-4 py-6 flex flex-col gap-4">
        <div className="mb-2">
          <h1 className="text-xl font-semibold">Viewer</h1>
        </div>

        {status === "generating" && (
          <div
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
            aria-label="Transcript generation progress"
            className="w-full h-2 rounded bg-muted overflow-hidden"
          >
            <div className="h-full bg-primary" style={{ width: `${progress}%` }} />
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle>Video</CardTitle>
            </CardHeader>
            <CardContent>
              <VideoPlayer src={videoSrc} onTimeUpdate={setCurrentTime} />
              <div className="mt-4 flex items-center gap-2">
                <Button
                  onClick={generateTranscript}
                  disabled={status === "generating" || status === "generated" || status === "translated"}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-md font-medium transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
                >
                  {status === "generating" ? "Generating..." : "Generate Transcript"}
                </Button>
                <Button 
                  onClick={translateToEnglish} 
                  disabled={!canTranslate}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-md font-medium transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
                >
                  Translate to English
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="md:col-span-1">
            <CardHeader>
              <CardTitle>Transcript</CardTitle>
            </CardHeader>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-4">
                <Label htmlFor="auto-scroll" className="text-sm font-medium">
                  Auto-scroll
                </Label>
                <Switch
                  id="auto-scroll"
                  checked={autoScroll}
                  onCheckedChange={setAutoScroll}
                />
              </div>
              <Tabs value={tab} onValueChange={(v) => setTab(v as "transcript" | "translation")}>
                <TabsList>
                  <TabsTrigger value="transcript">Transcript</TabsTrigger>
                  <TabsTrigger
                    value="translation"
                    disabled={status === "idle" || status === "upload-ready" || status === "generating"}
                  >
                    Translation
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="transcript" className="mt-3 p-0">
                  {status === "generated" || status === "translated" ? (
                    <TranscriptPanel
                      transcript={originalTranscript}
                      activeIndex={activeIndex}
                      currentTime={currentTime}
                      autoScroll={autoScroll}
                      onSelectLine={(i) => {
                        const line = originalTranscript[i]
                        console.log('onSelectLine called with:', i, line)
                        if (line) {
                          console.log('Seeking to time:', line.start)
                          seekTo(line.start)
                        }
                      }}
                    />
                  ) : (
                    <div className="text-sm text-muted-foreground">No transcript yet. Click "Generate Transcript".</div>
                  )}
                </TabsContent>

                <TabsContent value="translation" className="mt-3 p-0">
                  {status === "translated" ? (
                    <TranscriptPanel
                      transcript={translatedTranscript}
                      activeIndex={activeIndex}
                      currentTime={currentTime}
                      autoScroll={autoScroll}
                      onSelectLine={(i) => {
                        const line = translatedTranscript[i]
                        if (line) seekTo(line.start)
                      }}
                    />
                  ) : (
                    <div className="text-sm text-muted-foreground">
                      Translation not ready yet. Click "Translate to English".
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </section>
    </main>
  )
}
