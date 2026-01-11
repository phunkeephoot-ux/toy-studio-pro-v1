
import { GoogleGenAI } from "@google/genai";
import { AspectRatio } from "../types";

const getAIClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key is missing. Please ensure your environment is correctly configured.");
  }
  return new GoogleGenAI({ apiKey });
};

export const generateImageFromText = async (prompt: string, aspectRatio: AspectRatio = "1:1"): Promise<string> => {
  const ai = getAIClient();
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          { text: prompt }
        ]
      },
      config: {
        imageConfig: {
          aspectRatio: aspectRatio
        }
      }
    });

    const candidates = response.candidates;
    if (!candidates || candidates.length === 0) {
      throw new Error("The AI model couldn't generate an image for this prompt. Try adjusting your description.");
    }

    const parts = candidates[0].content.parts;
    for (const part of parts) {
      if (part.inlineData) {
        if (!part.inlineData.data || !part.inlineData.mimeType) continue;
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }

    throw new Error("The model responded but no image data was found in the output.");
  } catch (err: any) {
    console.error("Gemini API Error:", err);
    if (err.message?.includes('429')) throw new Error("Too many requests. Please wait a moment before trying again.");
    if (err.message?.includes('safety')) throw new Error("This prompt was flagged by the safety filters. Please try a different description.");
    throw err;
  }
};

export const editImageWithText = async (base64Image: string, prompt: string): Promise<string> => {
  const ai = getAIClient();
  
  // Extract mime type and data from data URL
  const matches = base64Image.match(/^data:([A-Za-z-+/]+);base64,(.+)$/);
  if (!matches) {
    throw new Error("The selected image format is invalid or corrupted.");
  }
  
  const mimeType = matches[1];
  const data = matches[2];

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: data,
              mimeType: mimeType
            }
          },
          { text: prompt }
        ]
      }
    });

    const candidates = response.candidates;
    if (!candidates || candidates.length === 0) {
      throw new Error("The AI model couldn't process this edit. The image or instructions might be too complex.");
    }

    const parts = candidates[0].content.parts;
    for (const part of parts) {
      if (part.inlineData) {
        if (!part.inlineData.data || !part.inlineData.mimeType) continue;
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }

    throw new Error("Edit completed but no image data was returned.");
  } catch (err: any) {
    console.error("Gemini Edit Error:", err);
    if (err.message?.includes('safety')) throw new Error("The edit instruction or image was flagged by safety filters.");
    throw err;
  }
};
