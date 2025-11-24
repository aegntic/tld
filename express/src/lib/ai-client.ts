import { createOpenAI } from "@ai-sdk/openai"
import { generateObject } from "ai"
import { z } from "zod"

// Initialize OpenRouter client
const openrouter = createOpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: process.env.OPENROUTER_API_KEY,
})

// Define the "Cheap" model for ranking
const CHEAP_MODEL = "x-ai/grok-4.1-fast"

// Define the "Premium" model for Beastmode
const PREMIUM_MODEL = "x-ai/grok-code-fast-1"

// Schema for the Ranking result
const RankSchema = z.object({
  score: z.number().min(0).max(100).describe("The 0-100 potential score of the domain"),
  reasoning: z.string().describe("A one-sentence justification for the score"),
})

// Schema for the Beastmode strategy
const BeastmodeSchema = z.object({
  concept: z.string().describe("The high-level business concept"),
  hook: z.string().describe("A punchy one-sentence Shark Tank pitch"),
  moat: z.string().describe("Why this is defensible"),
  visuals: z.object({
    vibe: z.string(),
    palette: z.array(z.string()),
  }),
})

export async function rankDomain(domain: string) {
  try {
    const { object } = await generateObject({
      model: openrouter(CHEAP_MODEL),
      schema: RankSchema,
      prompt: `Analyze the domain "${domain}" for a domain flipper. Give it a raw potential score (0-100) based on brandability, length, and extension value. Be critical.`,
    })
    return object
  } catch (error) {
    console.error("Ranking failed:", error)
    // Fallback for demo/error states
    return { score: 0, reasoning: "Analysis failed. Try again." }
  }
}

export async function generateBeastmode(domain: string) {
  try {
    const { object } = await generateObject({
      model: openrouter(PREMIUM_MODEL),
      schema: BeastmodeSchema,
      prompt: `You are the Visionary. Apply "Beastmode" strategy to the domain "${domain}". 
      Ignore standard ideas. Find the billion-dollar pivot. 
      Define the Concept, the Hook, the Moat, and the Visual Vibe.`,
    })
    return object
  } catch (error) {
    console.error("Beastmode failed:", error)
    throw error
  }
}
