import { ArrowUpRight } from 'lucide-react'
import { usePageTitle } from '@/lib/usePageTitle'
import { ProximityText } from '@/components/fx/Text'
import { Arrow } from '@/components/fx/Scribble'
import { Button } from '@/components/ui/Button'

export default function NotFound() {
  usePageTitle('Page not found')
  return (
    <section data-theme="ink" className="relative flex min-h-[100svh] flex-col items-center justify-center overflow-hidden bg-ink px-5 pb-16 pt-32 text-center">
      <h1 className="sr-only">Page not found</h1>
      <p className="label">Error 404 · this page skipped class</p>
      <ProximityText text="404" className="mt-6 text-[38vw] leading-[0.8] tracking-[-0.06em] sm:text-[30vw]" radius={420} />
      <div className="relative mt-8">
        <p className="font-serif text-3xl italic text-mint sm:text-4xl">Wrong turn. Happens to the best engineers.</p>
        <Arrow trigger="load" className="absolute -right-20 -top-10 hidden w-16 rotate-12 text-mint sm:block" />
      </div>
      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <Button to="/" variant="mint" size="lg">Back to home</Button>
        <Button to="/courses" variant="outline" size="lg" iconRight={<ArrowUpRight className="size-4" />}>
          Browse programs
        </Button>
      </div>
    </section>
  )
}
