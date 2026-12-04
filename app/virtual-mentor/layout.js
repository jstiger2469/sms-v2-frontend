import { Bricolage_Grotesque, IBM_Plex_Mono, Instrument_Sans } from 'next/font/google'
import './vm.css'

const display = Bricolage_Grotesque({ subsets: ['latin'], variable: '--font-display' })
const sans = Instrument_Sans({ subsets: ['latin'], variable: '--font-sans' })
const mono = IBM_Plex_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-mono' })

export const metadata = {
  title: 'GoMentor: a virtual mentor with a human in the loop',
  description:
    'Students text. The virtual mentor listens to every message, reads how they are really doing, and pages a real person when it matters.',
}

export default function VirtualMentorLayout({ children }) {
  return <div className={`vm-root ${display.variable} ${sans.variable} ${mono.variable}`}>{children}</div>
}
