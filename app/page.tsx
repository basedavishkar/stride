import Link from 'next/link'
import Image from 'next/image'
import { Navbar } from '@/components/ui/navbar'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'

export default function LandingPage() {
  return (
    <div>
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 sm:px-6">
        <section className="py-14 sm:py-20">
          <div className="grid items-center gap-10 sm:grid-cols-2">
            <div>
              <h1 className="font-display text-4xl sm:text-5xl font-extrabold leading-tight">
                Turn your money into a <span className="text-gradient">game</span>
              </h1>
              <p className="mt-4 text-muted max-w-prose">
                Climb your Wealth Tower with tiny daily actions. Stride makes money feel approachable, playful, and consistent.
              </p>
              <div className="mt-6 flex items-center gap-3">
                <Link href="/signin"><Button size="lg">Start Striding</Button></Link>
                <a href="#how" className="text-sm font-medium text-muted hover:text-fg">How it works</a>
              </div>
            </div>
            <div className="relative">
              <div className="absolute -inset-6 -z-10 rounded-[24px] bg-gradient-to-br from-brand-purple/10 via-brand-green/10 to-brand-gold/10 blur-2xl" />
              <Card className="relative overflow-hidden">
                <CardHeader>
                  <CardTitle>Wealth Tower Preview</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between text-sm">
                      <span>Daily Action</span>
                      <span className="text-muted">3/7</span>
                    </div>
                    <Progress value={42} />
                    <div className="grid grid-cols-3 gap-3">
                      {[1,2,3].map((i) => (
                        <div key={i} className="rounded-xl border border-border bg-white p-4 text-center">
                          <div className="text-2xl">🏦</div>
                          <div className="mt-1 text-xs text-muted">Step {i}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        <section id="how" className="py-14 sm:py-20">
          <h2 className="font-display text-2xl sm:text-3xl font-bold">Build wealth one tiny step at a time</h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-3">
            {[
              { title: 'Tiny daily actions', desc: 'Reduce stress by focusing on what you can do today.' },
              { title: 'Progress that sticks', desc: 'Streaks, levels, and a friendly Wealth Tower keep you motivated.' },
              { title: 'Playful, not scary', desc: 'Duolingo fun, Headspace calm, Notion cleanliness.' },
            ].map((f) => (
              <Card key={f.title}>
                <CardHeader><CardTitle>{f.title}</CardTitle></CardHeader>
                <CardContent className="text-muted">{f.desc}</CardContent>
              </Card>
            ))}
          </div>
        </section>

        <footer className="py-10 text-center text-xs text-muted">
          <div className="flex items-center justify-center gap-2">
            <Image src="/stride-wordmark.svg" alt="Stride" width={80} height={20} />
            <span>© {new Date().getFullYear()}</span>
          </div>
        </footer>
      </main>
    </div>
  )
}
