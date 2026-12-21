"use client"

import dynamic from "next/dynamic"
import { HeroSection } from "@/components/HeroSection"
import { BenefitsSection } from "@/components/BenefitsSection"
import { SkillsSection } from "@/components/SkillsSection"
import { ProcessSection } from "@/components/ProcessSection"
import { BlogHighlights } from "@/components/BlogHighlights"
import { TestimonialsSection } from "@/components/TestimonialsSection"
import { CTASection } from "@/components/CTASection"

const BrassField = dynamic(() => import("@/components/home/BrassField").then((m) => m.BrassField), { ssr: false })

export default function Home() {
  return (
    <main className="contents">
      <BrassField />
      <HeroSection />
      <BenefitsSection />
      <SkillsSection />
      <ProcessSection />
      <BlogHighlights />
      <TestimonialsSection />
      <CTASection />
    </main>
  )
}
