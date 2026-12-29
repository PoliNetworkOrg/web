import { createFileRoute } from "@tanstack/react-router"
import { AboutUs } from "@/components/home/about-us"
import { Hero } from "@/components/home/hero"
import { LatestArticles } from "@/components/home/latest-articles"
import { Materials } from "@/components/home/materials"
import { Projects } from "@/components/home/projects"
import { fetchFeaturedProjects, fetchLatestArticles } from "@/queries/functions"

export const Route = createFileRoute("/")({
  // The featured projects come from the backend at request time, like /progetti
  loader: async ({ context }) => {
    const [featured, articles] = await Promise.all([
      fetchFeaturedProjects(),
      // The home page never fails because of the blog
      fetchLatestArticles({ data: { locale: context.locale } }).catch(() => []),
    ])
    return { featured, articles }
  },
  component: Home,
})

function Home() {
  const { featured, articles } = Route.useLoaderData()
  return (
    <main className="w-full">
      <Hero />
      <Materials />
      <Projects featured={featured} />
      <LatestArticles articles={articles} />
      <AboutUs />
    </main>
  )
}
