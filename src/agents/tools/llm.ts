import { ChatGoogleGenerativeAI } from '@langchain/google-genai'
import { z } from 'zod'
import { LLMModels } from '@/types'

export class LLM {
  private model: ChatGoogleGenerativeAI

  constructor(model: LLMModels) {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error('GEMINI_API_KEY is not set')
    }
    console.warn('Using model:', model)
    this.model = new ChatGoogleGenerativeAI({
      model,
      apiKey: process.env.GEMINI_API_KEY,
      temperature: 0.5,
    })
  }

  async queryStructured<T extends z.ZodTypeAny>(
    prompt: string,
    schema: T
  ): Promise<z.infer<T>> {
    try {
      if (!prompt) {
        throw new Error('Prompt is required.')
      }
      const modelWithStructuredOutput = this.model.withStructuredOutput(schema)
      const result = await modelWithStructuredOutput.invoke(prompt)
      return result as z.infer<T>
    } catch (err) {
      console.error('Error querying model:', err)
      if (err instanceof z.ZodError) {
        console.error(
          'Schema validation errors:',
          JSON.stringify(err.issues, null, 2)
        )
      }
      throw new Error(
        `Failed to query model: ${err instanceof Error ? err.message : String(err)}`
      )
    }
  }
}
