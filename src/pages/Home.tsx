import { Bento } from '@/components/site/Bento'
import { Hero } from '@/components/site/Hero'
import { CountdownCTA, FeaturedCourses, Journey, Outcomes, StoriesCarousel } from '@/components/site/HomeSections'
import { SectionHeader } from '@/components/ui/primitives'
import { usePageTitle } from '@/lib/usePageTitle'

export default function Home() {
  usePageTitle('Learn. Build. Get hired.')
  return (
    <>
      <Hero />
      <section className="container-x py-24 sm:py-32">
        <SectionHeader
          eyebrow="Why WissensTecknik"
          title={
            <>
              Great careers aren’t built by watching videos. <span className="text-muted">They’re built by doing the work — with someone who has done it.</span>
            </>
          }
        />
        <div className="mt-14">
          <Bento />
        </div>
      </section>
      <Journey />
      <FeaturedCourses />
      <Outcomes />
      <StoriesCarousel />
      <CountdownCTA />
    </>
  )
}
