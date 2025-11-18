

import { GoogleGenAI, Type } from "@google/genai";
import { type ChapterContent } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const chapterSchema = {
  type: Type.OBJECT,
  properties: {
    title: {
      type: Type.STRING,
      description: "A compelling and clear chapter title related to the symptom."
    },
    content: {
      type: Type.STRING,
      description: "The full chapter content as a single string. Use markdown for formatting, including headings (e.g., '### Potential Causes'), bullet points, and bold text. The content should be well-structured with sections for: 1. Understanding the Symptom, 2. Common Causes, 3. Home Care and Relief Strategies, 4. When to See a Doctor."
    }
  },
  required: ["title", "content"]
};


export async function generateChapter(symptom: string): Promise<ChapterContent> {
  const prompt = `You are an expert medical writer and co-author, tasked with helping a user write a book titled "The Symptom Solver: A Practical Guide to Understanding and Treating Common Ailments".

The user will provide a single symptom. Your job is to write a clear, concise, and helpful chapter about that symptom.

The tone should be informative, empathetic, and easy for a layperson to understand. AVOID giving direct medical advice. Instead, focus on explaining potential causes, common home care strategies, and clear indicators for when to seek professional medical help.

Please provide your response strictly in the JSON format defined by the schema. Do not include any text or markdown formatting before or after the JSON object.

The user's symptom is: "${symptom}"`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: chapterSchema,
        temperature: 0.7,
        topP: 0.95,
      },
    });

    const jsonString = response.text;
    const parsed = JSON.parse(jsonString);

    if (parsed && typeof parsed.title === 'string' && typeof parsed.content === 'string') {
        return parsed as ChapterContent;
    } else {
        throw new Error("Invalid JSON structure received from API.");
    }
  } catch (error) {
    console.error("Error generating chapter:", error instanceof Error ? error.message : error);
    throw new Error("Failed to generate chapter. The AI model may be temporarily unavailable.");
  }
}