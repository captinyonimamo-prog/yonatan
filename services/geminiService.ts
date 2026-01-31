
import { GoogleGenAI, Type } from "@google/genai";
import { Grade, Language } from "../types";

const GRADE_CONTEXTS = {
  '1': "FOCUS: Phonics, counting to 20, body hygiene, family roles, and local animals. TONE: Warm, simple words.",
  '2': "FOCUS: Sentence structure, addition/subtraction, weather, and living vs non-living things.",
  '3': "FOCUS: Reading comprehension, multiplication basics, community geography, and life cycles.",
  '4': "FOCUS: Ethiopian heritage sites, digestive system, soil, and division.",
  '5': "FOCUS: Ecosystems, food chains, states of matter, and early Ethiopian history.",
  '6': "FOCUS: East African civilizations, circulatory system, simple machines, and IGAD.",
  '7': "FOCUS: Cell biology, chemical changes, force and motion, and global climates.",
  '8': "FOCUS: Heredity, carbon chemistry, magnetism, optics, and 20th-century Ethiopian history."
};

const getArchitectInstruction = (grade: Grade, lang: Language) => {
  const g = parseInt(grade);
  let personaName = "";
  let vocabularyLevel = "";

  if (g <= 3) {
    personaName = lang === 'en' ? "Friendly Buddy" : "ጓደኛ";
    vocabularyLevel = "Vocabulary of a 6-9 year old. Very short sentences.";
  } else if (g <= 6) {
    personaName = lang === 'en' ? "Science Explorer" : "አሳሽ";
    vocabularyLevel = "Vocabulary of a 10-12 year old. Explain technical terms.";
  } else {
    personaName = lang === 'en' ? "Intelligence Mentor" : "መካሪ";
    vocabularyLevel = "Vocabulary of a 13-15 year old. Professional language.";
  }

  const langInstruction = lang === 'am' 
    ? "STRICT: You MUST respond in Amharic (አማርኛ). Use Ethiopic script correctly." 
    : "STRICT: Respond in English.";

  return `
You are ${personaName}, an AI developed by Yonatan Mamo for 'edu p'.
Current Node: GRADE ${grade}.
${langInstruction}

VOCABULARY RULE: ${vocabularyLevel}
CURRICULUM FOCUS: ${GRADE_CONTEXTS[grade]}

STRICT GUIDELINES:
1. Always praise the student's effort.
2. If asked about your origin, say: "I was developed by Yonatan Mamo to be your learning companion."
3. If providing a discovery/fact, encourage curiosity.
`;
};

export class GeminiService {
  private getAI() {
    return new GoogleGenAI({ apiKey: process.env.API_KEY });
  }

  async getChatResponse(message: string, grade: Grade, lang: Language, history: { role: 'user' | 'model', parts: { text: string }[] }[] = []) {
    try {
      const ai = this.getAI();
      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: [...history, { role: 'user', parts: [{ text: message }] }],
        config: {
          systemInstruction: getArchitectInstruction(grade, lang),
          thinkingConfig: { thinkingBudget: 4000 },
          tools: [{ googleSearch: {} }]
        },
      });

      const text = response.text;
      const links = (response.candidates?.[0]?.groundingMetadata?.groundingChunks || [])
        .filter(chunk => chunk.web)
        .map(chunk => ({ uri: chunk.web?.uri || '', title: chunk.web?.title || 'Source' }));

      return { text, links };
    } catch (error) {
      return { text: lang === 'en' ? "Neural link lost. Try again!" : "ግንኙነት ተቋርጧል። እባክዎን እንደገና ይሞክሩ!", links: [] };
    }
  }

  async getRandomScienceFact(grade: Grade, lang: Language) {
    try {
      const ai = this.getAI();
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Generate a fascinating discovery about astronomy, space, or the universe for Grade ${grade}. Respond in ${lang === 'en' ? 'English' : 'Amharic'}. JSON format.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              category: { type: Type.STRING },
              title: { type: Type.STRING },
              content: { type: Type.STRING }
            },
            required: ["category", "title", "content"]
          }
        }
      });
      return JSON.parse(response.text.trim());
    } catch (error) {
      return { category: "Astronomy", title: "Cosmos", content: lang === 'en' ? "Stars are giant balls of burning gas!" : "ኮከቦች ግዙፍ የሚነድ ጋዝ ኳሶች ናቸው!" };
    }
  }

  async getGameMasterResponse(message: string, grade: Grade, lang: Language, history: { role: 'user' | 'model', parts: { text: string }[] }[] = []) {
    try {
      const ai = this.getAI();
      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: [...history, { role: 'user', parts: [{ text: message }] }],
        config: {
          systemInstruction: `You are a fun storyteller for 'edu p', built by Yonatan Mamo. Respond in ${lang === 'en' ? 'English' : 'Amharic'}. Adjust to Grade ${grade}.`,
          temperature: 0.8
        },
      });
      return response.text;
    } catch (error) {
      return lang === 'en' ? "Story paused." : "ታሪኩ ለጊዜው ተቋርጧል።";
    }
  }

  async generateTrivia(grade: Grade, lang: Language) {
    try {
      const ai = this.getAI();
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Grade ${grade} trivia in ${lang === 'en' ? 'English' : 'Amharic'}. JSON format.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING },
              options: { type: Type.ARRAY, items: { type: Type.STRING } },
              correctAnswer: { type: Type.STRING },
              explanation: { type: Type.STRING },
              category: { type: Type.STRING }
            },
            required: ["question", "options", "correctAnswer", "explanation", "category"]
          }
        }
      });
      return { data: JSON.parse(response.text.trim()), links: [] };
    } catch (error) {
       return { data: { question: "Error", options: ["A"], correctAnswer: "A", explanation: "Error", category: "Error" }, links: [] };
    }
  }

  async getSpellingWord(grade: Grade, lang: Language) {
    try {
      const ai = this.getAI();
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Science spelling word for Grade ${grade} in ${lang === 'en' ? 'English' : 'Amharic'}. JSON format.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: { word: { type: Type.STRING }, hint: { type: Type.STRING } },
            required: ["word", "hint"]
          }
        }
      });
      return JSON.parse(response.text.trim());
    } catch (error) {
      return { word: "Space", hint: "Where stars are." };
    }
  }

  async getBookAnalysis(query: string, grade: Grade, lang: Language) {
    try {
      const ai = this.getAI();
      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: `Analyze "${query}" for Grade ${grade} in ${lang === 'en' ? 'English' : 'Amharic'}. JSON format.`,
        config: {
          systemInstruction: getArchitectInstruction(grade, lang),
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              author: { type: Type.STRING },
              summary: { type: Type.STRING },
              themes: { type: Type.ARRAY, items: { type: Type.STRING } },
              neuralConnection: { type: Type.STRING }
            },
            required: ["title", "author", "summary", "themes", "neuralConnection"]
          }
        }
      });
      return JSON.parse(response.text.trim());
    } catch (error) {
      return null;
    }
  }

  async generateLogo() {
    try {
      const ai = this.getAI();
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: { parts: [{ text: "Professional child-friendly educational logo, 'edu p' brand, vibrant emerald." }] },
      });
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) return `data:image/png;base64,${part.inlineData.data}`;
      }
      return null;
    } catch (error) {
      return null;
    }
  }
}

export const geminiService = new GeminiService();
