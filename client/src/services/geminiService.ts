import { GoogleGenAI } from "@google/genai";

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const ai = API_KEY ? new GoogleGenAI({ apiKey: API_KEY }) : null;

export const geminiService = {
  async summarize(content: string): Promise<string> {
    if (!ai) return new Promise(resolve => setTimeout(() => resolve(content.slice(0, 100) + "..."), 500));
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `Summarize the following note into a concise 1-2 sentence summary. \n\nNote Content:\n${content}`,
      });
      return response.text || "";
    } catch (error) {
      console.error("Gemini Error:", error);
      return "Failed to generate summary.";
    }
  },

  async generateTags(content: string): Promise<string[]> {
    if (!ai) return new Promise(resolve => setTimeout(() => resolve(['mock', 'ai', 'notes']), 500));
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `Extract 3-5 relevant topic tags from this note. Return ONLY tags as comma-separated list. No hash symbols.\n\nNote Content:\n${content}`,
      });
      return (response.text || "").split(',').map(t => t.trim()).filter(t => t.length > 0);
    } catch (error) {
      console.error("Gemini Tagging Error:", error);
      return [];
    }
  }
};
