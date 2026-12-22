import { llmsTxtResponse } from "@/lib/llms"

export const dynamic = "force-static"

/** General version, in English. Each language has its own at /<locale>/llms.txt. */
export function GET() {
  return llmsTxtResponse("en")
}
