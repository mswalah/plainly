import { NextRequest, NextResponse } from "next/server";
import { READING_LEVELS, SYSTEM_PROMPT, ReadingLevel } from "@/lib/levels";

export const runtime = "nodejs";

interface SimplifyRequestBody {
  text: string;
  level: ReadingLevel;
}

interface JargonItem {
  term: string;
  definition: string;
}

interface ParsedResult {
  plain_text: string;
  jargon: JargonItem[];
}

function extractJson(raw: string): ParsedResult {
  // Models occasionally wrap JSON in markdown fences despite instructions not to.
  const cleaned = raw.replace(/```json/gi, "").replace(/```/g, "").trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end === -1) {
    throw new Error("Model did not return JSON");
  }
  const jsonSlice = cleaned.slice(start, end + 1);
  return JSON.parse(jsonSlice);
}

import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY!,
});

export async function POST(req: NextRequest) {
  try {
    const body: SimplifyRequestBody = await req.json();
    const { text, level } = body;

    if (!text || typeof text !== "string" || text.trim().length < 1) {
      return NextResponse.json(
        { error: "No text provided." },
        { status: 400 }
      );
    }

    if (text.length > 6000) {
      return NextResponse.json(
        {
          error:
            "That text is too long for the demo. Try under 6000 characters.",
        },
        { status: 400 }
      );
    }

    const levelConfig =
      READING_LEVELS[level] ?? READING_LEVELS.everyday;

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        {
          error: "Server is missing GEMINI_API_KEY.",
        },
        { status: 500 }
      );
    }

    const userPrompt = `
Reading level instruction:
${levelConfig.instruction}

Original text to rewrite:

"""
${text}
"""
`;

    const result = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [
        {
          role: "user",
          parts: [
            {
              text: `${SYSTEM_PROMPT}\n\n${userPrompt}`,
            },
          ],
        },
      ],
      config: {
        temperature: 0.3,
        responseMimeType: "application/json",
      },
    });

    const rawContent = result.text ?? "";

    let parsed: ParsedResult;

    try {
      parsed = extractJson(rawContent);
    } catch {
      parsed = {
        plain_text: rawContent.trim(),
        jargon: [],
      };
    }

    return NextResponse.json({
      plainText: parsed.plain_text,
      jargon: parsed.jargon ?? [],
    });
  } catch (err) {
    console.error("Gemini error:", err);

    return NextResponse.json(
      {
        error: "The simplification service failed.",
      },
      {
        status: 500,
      }
    );
  }
}