'use client'

import Hero from './_components/Hero'
import ScrollStory from './_components/ScrollStory'
import Triggers from './_components/Triggers'
import Film from './_components/Film'
import Demo from './_components/Demo'
import Receptionist from './_components/Receptionist'
import { useParallax, useRevealAll } from './_components/hooks'

export default function VirtualMentorPage() {
  useRevealAll()
  useParallax()
  return (
    <main>
      <header className="sticky top-0 z-40 border-b border-[var(--line)] bg-[#e9edf3]/80 backdrop-blur-md">
        <nav className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3.5">
          <a href="#top" className="vm-display text-xl text-[var(--ink)]">GoMentor</a>
          <div className="flex items-center gap-1 text-sm sm:gap-2">
            <a href="#how" className="hidden rounded-full px-3 py-2 text-[var(--ink-2)] hover:text-[var(--ink)] sm:inline">How it works</a>
            <a href="#demo" className="hidden rounded-full px-3 py-2 text-[var(--ink-2)] hover:text-[var(--ink)] sm:inline">Try it</a>
            <a href="#talk" className="rounded-full bg-[var(--ink)] px-4 py-2 font-semibold text-white hover:bg-black">Talk to Sage</a>
          </div>
        </nav>
      </header>
      <div id="top" />
      <Hero />
      <Film />
      <ScrollStory />
      <Triggers />
      <Demo />
      <Receptionist />
      <footer className="border-t border-[var(--line)]">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-10 text-sm text-[var(--muted)] sm:flex-row sm:items-center sm:justify-between">
          <span className="vm-display text-lg text-[var(--ink)]">GoMentor</span>
          <span>AI keeps watch. People take care. · If someone is in crisis, call or text 988 (US).</span>
        </div>
      </footer>
    </main>
  )
}
