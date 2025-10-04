import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function HomePage() {
  return (
    <>
      <header className="bg-primary text-primary-foreground">
        <div className="mx-auto max-w-5xl px-6 py-3 flex items-center justify-between">
          <span className="font-semibold tracking-tight">Transcript Studio</span>
          <nav className="text-sm opacity-90">
            <a href="/upload" className="underline-offset-4 hover:underline">
              Upload
            </a>
          </nav>
        </div>
      </header>
      <main className="min-h-dvh bg-background text-foreground">
        <section className="mx-auto max-w-3xl px-6 py-16 flex flex-col items-center text-center gap-6">
          <h1 className="text-3xl md:text-4xl font-semibold text-balance">Video Transcript & Translation Prototype</h1>
          <p className="text-muted-foreground text-pretty">
            Upload a video, generate a simulated transcript, and see synchronized highlighting as it plays. Then
            translate to English with one click.
          </p>
          <div className="flex items-center gap-4">
            <Button asChild>
              <Link href="/upload">Get started — Upload</Link>
            </Button>
            <Button variant="secondary" asChild>
              <Link href="/viewer">Open Viewer</Link>
            </Button>
          </div>
        </section>
      </main>
    </>
  )
}
