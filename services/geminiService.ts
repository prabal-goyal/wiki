
import {GoogleGenAI, ThinkingLevel} from '@google/genai';

const API_KEY = process.env.GEMINI_API_KEY || process.env.API_KEY;

// This check is for development-time feedback.
if (!API_KEY) {
  console.error(
    'API key environment variable is not set. Configure GEMINI_API_KEY or API_KEY.',
  );
}

// The "!" asserts API_KEY is non-null after the check.
let aiInstance: GoogleGenAI | null = null;

function getAI() {
  if (!aiInstance) {
    if (!API_KEY) {
      throw new Error('GEMINI_API_KEY/API_KEY is not set');
    }
    aiInstance = new GoogleGenAI({ apiKey: API_KEY });
  }
  return aiInstance;
}

const artModelName = 'gemini-3.1-flash-lite-preview';
const textModelName = 'gemini-3.1-flash-lite-preview';
/**
 * Art-direction toggle for ASCII art generation.
 * `true`: Slower, higher-quality results (allows the model to "think").
 * `false`: Faster, potentially lower-quality results (skips thinking).
 */
const ENABLE_THINKING_FOR_ASCII_ART = false;

/**
 * Art-direction toggle for blocky ASCII text generation.
 * `true`: Generates both creative art and blocky text for the topic name.
 * `false`: Generates only the creative ASCII art.
 */
const ENABLE_ASCII_TEXT_GENERATION = false;
const MAX_TEXT_OUTPUT_TOKENS = 140;
const MAX_RANDOM_WORD_OUTPUT_TOKENS = 12;
const MAX_ASCII_OUTPUT_TOKENS = 280;

const PRABAL_FACTS = [
  '2+ years frontend experience; focus: scalable apps, performance, UX.',
  'VoxturrLabs: SDE (Sep 2024-present), intern (Feb-Aug 2024).',
  'Impact: GraphQL optimizations (~85% faster loads), RBAC, UI perf +30%.',
  'Stack: Next.js, React, TypeScript, GraphQL, Apollo, TanStack, Tailwind, ShadCN, Framer Motion, Zustand, Playwright, Vitest.',
  'Projects: Auto Server Client (npm App Router utility), Movie AI (semantic search).',
  'Education: B.Tech ECE (BIT), CGPA 8.15.',
  'Interests: open source, community contributions, sports.',
].join('\n');

export interface AsciiArtData {
  art: string;
  text?: string; // Text is now optional
}

function getActualGeminiErrorMessage(error: unknown): string {
  const fallback = 'An unknown error occurred.';
  if (!(error instanceof Error)) return fallback;

  const rawMessage = error.message || fallback;

  // Gemini SDK sometimes embeds a JSON payload as the error message.
  try {
    const parsed = JSON.parse(rawMessage) as any;
    const apiError = parsed?.error;
    const apiMessage = typeof apiError?.message === 'string' ? apiError.message : '';

    if (apiMessage) return apiMessage;
  } catch {
    // Not JSON; keep original message below.
  }

  return rawMessage;
}

/**
 * Streams a definition for a given topic from the Gemini API.
 * @param topic The word or term to define.
 * @returns An async generator that yields text chunks of the definition.
 */
export async function* streamDefinition(
  topic: string,
): AsyncGenerator<string, void, undefined> {
  if (!API_KEY) {
    yield 'Error: API key is not configured. Please check GEMINI_API_KEY or API_KEY.';
    return;
  }

  const safeTopic = topic.trim().slice(0, 80);
  const systemPrompt = `Role: concise career wiki assistant.
  Facts:
  ${PRABAL_FACTS}
  Task:
  - Define "${safeTopic}" in Prabal's career context.
  - Output exactly 2 short paragraphs.
  - Each paragraph should be 1–2 sentences.
  - No markdown, labels, or bullets.`;

  try {
    const ai = getAI();
    const response = await ai.models.generateContentStream({
      model: textModelName,
      contents: systemPrompt,
      config: {
        // Disable thinking for the lowest possible latency, as requested.
        thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
        maxOutputTokens: MAX_TEXT_OUTPUT_TOKENS,
      },
    });

    for await (const chunk of response) {
      if (chunk.text) {
        yield chunk.text;
      }
    }
  } catch (error) {
    console.error('Error streaming from Gemini:', error);
    const errorMessage = getActualGeminiErrorMessage(error);
    yield `Error: Could not generate content for "${topic}". ${errorMessage}`;
    return;
  }
}

/**
 * Generates a single random word or concept using the Gemini API.
 * @returns A promise that resolves to a single random word.
 */
export async function getRandomWord(): Promise<string> {
  if (!API_KEY) {
    throw new Error('API key is not configured. Set GEMINI_API_KEY or API_KEY.');
  }

  const prompt = 'Return one random English word or two-word concept. Output only the term.';

  try {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: textModelName,
      contents: prompt,
      config: {
        // Disable thinking for low latency.
        thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
        maxOutputTokens: MAX_RANDOM_WORD_OUTPUT_TOKENS,
      },
    });
    return response.text.trim();
  } catch (error) {
    console.error('Error getting random word from Gemini:', error);
    const errorMessage = getActualGeminiErrorMessage(error);
    throw new Error(`Could not get random word: ${errorMessage}`);
  }
}

/**
 * Generates ASCII art and optionally text for a given topic.
 * @param topic The topic to generate art for.
 * @returns A promise that resolves to an object with art and optional text.
 */
export async function generateAsciiArt(topic: string): Promise<AsciiArtData> {
  if (!API_KEY) {
    throw new Error('API key is not configured. Set GEMINI_API_KEY or API_KEY.');
  }
  
  const safeTopic = topic.trim().slice(0, 80);
  const artPromptPart = `"art": ASCII visualization of "${safeTopic}".
- Use only: │─┌┐└┘├┤┬┴┼►◄▲▼○●◐◑░▒▓█▀▄■□▪▫★☆♦♠♣♥⟨⟩/\\_|
- Keep concise but recognizable.
- Use \\n for line breaks.`;


  const keysDescription = `one key: "art"`;
  const promptBody = artPromptPart;

  const prompt = `For "${topic}", create a JSON object with ${keysDescription}.
${promptBody}

Return ONLY the raw JSON object, no additional text. The response must start with "{" and end with "}" and contain only the art property.`;

  const maxRetries = 3;
  let lastError: Error | null = null;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      // FIX: Construct config object conditionally to avoid spreading a boolean
      const config: any = {
        responseMimeType: 'application/json',
        maxOutputTokens: MAX_ASCII_OUTPUT_TOKENS,
      };
      if (ENABLE_THINKING_FOR_ASCII_ART) {
        config.thinkingConfig = { thinkingLevel: ThinkingLevel.MINIMAL };
      }

      const ai = getAI();
      const response = await ai.models.generateContent({
        model: artModelName,
        contents: prompt,
        config: config,
      });

      let jsonStr = response.text.trim();
      
      // Remove any markdown code fences if present
      const fenceRegex = /^```(?:json)?\s*\n?(.*?)\n?\s*```$/s;
      const match = jsonStr.match(fenceRegex);
      if (match && match[1]) {
        jsonStr = match[1].trim();
      }

      // Ensure the string starts with { and ends with }
      if (!jsonStr.startsWith('{') || !jsonStr.endsWith('}')) {
        throw new Error('Response is not a valid JSON object');
      }

      const parsedData = JSON.parse(jsonStr) as AsciiArtData;
      
      // Validate the response structure
      if (typeof parsedData.art !== 'string' || parsedData.art.trim().length === 0) {
        throw new Error('Invalid or empty ASCII art in response');
      }
      
      // If we get here, the validation passed
      const result: AsciiArtData = {
        art: parsedData.art,
      };

      if (ENABLE_ASCII_TEXT_GENERATION && parsedData.text) {
        result.text = parsedData.text;
      }
      
      return result;

    } catch (error) {
      lastError = new Error(getActualGeminiErrorMessage(error));
      console.warn(`Attempt ${attempt}/${maxRetries} failed:`, lastError.message);
      
      if (attempt === maxRetries) {
        console.error('All retry attempts failed for ASCII art generation');
        throw new Error(`Could not generate ASCII art after ${maxRetries} attempts: ${lastError.message}`);
      }
      // Continue to next attempt
    }
  }

  // This should never be reached, but just in case
  throw lastError || new Error('All retry attempts failed');
}
