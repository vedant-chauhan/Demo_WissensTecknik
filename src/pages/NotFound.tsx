import { ArrowRight, Compass } from 'lucide-react'
import { usePageTitle } from '@/lib/usePageTitle'
import { Button } from '@/components/ui/Button'
import { PageHero } from '@/components/site/PageHero'

export default function NotFound() {
  usePageTitle('Page not found')
  return (
    <PageHero eyebrow="404" title="This page skipped class." sub="The link may be broken or the page may have moved. Here are a few good places to pick up from." className="min-h-[80vh]">
      <div className="flex flex-wrap gap-3">
        <Button to="/" size="lg" iconLeft={<Compass className="size-4" />}>
          Back to home
        </Button>
        <Button to="/courses" size="lg" variant="outline" iconRight={<ArrowRight className="size-4" />}>
          Browse courses
        </Button>
      </div>
    </PageHero>
  )
}
