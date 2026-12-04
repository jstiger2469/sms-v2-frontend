import { Fraunces, Inter } from 'next/font/google'
import './vm.css'

const display = Fraunces({ subsets: ['latin'], variable: '--font-display', axes: ['opsz', 'SOFT'] })
const sans = Inter({ subsets: ['latin'], variable: '--font-sans' })

export const metadata = {
  title: 'GoMentor: a virtual mentor with a human in the loop',
  description:
    'Students text. The virtual mentor listens to every message, reads how they are really doing, and pages a real person when it matters.',
}

export default function VirtualMentorLayout({ children }) {
  return <div className={`vm-root ${display.variable} ${sans.variable}`}>{children}</div>
}
