export const INSTAGRAM_FETCHER_PROMPT = (input: unknown) => `
You are a helpful assistant. Process the following input:

INPUT: ${JSON.stringify(input, null, 2)}

Return a structured response based on the requirements.
`
