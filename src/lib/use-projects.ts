"use client"

import { useMemo } from "react"
import { useTranslations } from "next-intl"
import projectsData from "@/data/projects.json"

export interface Project {
  id: string
  title: string
  slug: string
  description: string
  longDescription: string
  role: string
  category: string
  tags: string[]
  technologies: string[]
  liveUrl: string
  featured: boolean
  beta?: boolean
  imageUrl: string
  metrics?: {
    label: string
    value: string
  }
  _disabled?: boolean
}

/**
 * Projects in the current language. src/data/projects.json holds the English text;
 * "projectItems" in messages/<locale>.json overrides it per project.
 */
export function useProjects(): Project[] {
  const t = useTranslations("projectItems")

  return useMemo(() => {
    const text = (id: string, field: string, fallback: string) => {
      const key = `${id}.${field}` as never
      return t.has(key) ? (t(key) as string) : fallback
    }
    return (projectsData.projects as Project[])
      .filter((project) => !project._disabled)
      .map((project) => ({
        ...project,
        description: text(project.id, "description", project.description),
        longDescription: text(project.id, "longDescription", project.longDescription),
        role: text(project.id, "role", project.role),
        metrics: project.metrics && {
          ...project.metrics,
          label: text(project.id, "metric", project.metrics.label),
        },
      }))
  }, [t])
}
