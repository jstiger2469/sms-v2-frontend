import Image from 'next/image'

const FRAMES = [
  { src: '/vm/student.jpg', alt: 'A student texting on a city bus in the evening', time: '9:42 PM', line: 'Jordan texts from the bus home.', pos: 'object-right' },
  { src: '/vm/mentor.jpg', alt: 'A mentor picking up a phone from an office desk', time: '9:43 PM', line: 'Ms. Rivera’s phone buzzes with the context.', pos: 'object-left', paged: true },
]

export default function Handoff() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-24 md:py-32">
      <div className="vm-reveal max-w-2xl">
        <h2 className="vm-display text-4xl leading-tight md:text-5xl">One minute between a hard text and a person who knows the student.</h2>
        <p className="mt-5 text-lg leading-relaxed text-[var(--ink-2)]">
          The virtual mentor replies first so the student is never left on read. The page goes to the person your program chose for that trigger.
        </p>
      </div>
      <div className="mt-12 grid gap-4 md:grid-cols-2">
        {FRAMES.map((f, i) => (
          <figure key={f.src} className="vm-reveal relative overflow-hidden rounded-[20px] bg-[var(--night)]" style={{ transitionDelay: `${i * 120}ms` }}>
            <Image src={f.src} alt={f.alt} width={1800} height={1004} sizes="(min-width: 768px) 560px, 100vw" className={`aspect-[4/3] w-full object-cover ${f.pos}`} />
            <figcaption className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-5 pt-16 text-white">
              <span className="text-[15px] leading-snug">{f.line}</span>
              <span className={`vm-mono shrink-0 rounded-full px-2.5 py-1 text-xs ${f.paged ? 'bg-[var(--coral)] text-white' : 'bg-white/15 text-white'}`}>{f.time}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  )
}
