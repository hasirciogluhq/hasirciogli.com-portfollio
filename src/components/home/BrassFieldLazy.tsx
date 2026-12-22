"use client"

import dynamic from "next/dynamic"

/** Browser-only wrapper, so the home page itself can stay a Server Component. */
export const BrassFieldLazy = dynamic(() => import("@/components/home/BrassField").then((m) => m.BrassField), {
  ssr: false,
})
