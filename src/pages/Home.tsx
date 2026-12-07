import { ArrowUpRight } from 'lucide-react'
import { featuredCourses } from '@/data/courses'
import { usePageTitle } from '@/lib/usePageTitle'
import { Hero } from '@/components/home/Hero'
import { Journey } from '@/components/home/Journey'
import { Manifesto } from '@/components/home/Manifesto'
import { PartnersBand } from '@/components/home/PartnersBand'
import { Ribbons } from '@/components/home/Ribbons'
import { StoriesRail } from '@/components/home/StoriesRail'
import { Toolkit } from '@/components/home/Toolkit'
import { CourseHoverList } from '@/components/site/CourseList'
import { SectionHead } from '@/components/site/Section'
import { Button } from '@/components/ui/Button'

export default function Home() {
  usePageTitle('Learn. Build. Get hired.')
  return (
    <>
      <Hero />
      <Ribbons />
      <Manifesto />
      <Journey />
      <section data-theme="paper" className="bg-bg py-28 sm:py-36">
        <div className="container-x">
          <SectionHead
            index="03"
            label="Programs"
            title="Twelve programs. / One *obsession:* / getting you hired."
            action={
              <Button to="/courses" variant="primary" iconRight={<ArrowUpRight className="size-4" />}>
                All 12 programs
              </Button>
            }
          />
          <div className="mt-16">
            <CourseHoverList courses={featuredCourses} />
          </div>
        </div>
      </section>
      <Toolkit />
      <StoriesRail />
      <PartnersBand />
    </>
  )
}
