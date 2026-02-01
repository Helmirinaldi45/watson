import { GoogleGenAI, Type } from "@google/genai";
import { GroundingResult, DailyBriefing } from "../types";
import {WatsonXAI} from "@ibm-cloud/watsonx-ai"
import {CloudantV1} from "@ibm-cloud/cloudant"
// Ensure API Key exists
const apiKey = "";
if (!apiKey) {
  console.error("API_KEY is missing from environment variables.");
}

const IBMAGENT = WatsonXAI.newInstance({

})
const DATABASEIBM = CloudantV1.newInstance({

})

const ai = new GoogleGenAI({ apiKey: apiKey || 'dummy-key' });

export const getGroundedInformation = async (query: string): Promise<GroundingResult> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: query,
      config: {
        tools: [{ googleSearch: {} }],
        systemInstruction: "Anda adalah 'Alpha', petugas informasi ahli untuk pemerintah Indonesia. Berikan informasi yang komprehensif, akurat, dan terkini dalam Bahasa Indonesia berdasarkan pertanyaan pengguna. Selalu sertakan sumber."
      }
    });

    const text = response.text || "Informasi tidak tersedia saat ini.";

    // Extract grounding chunks if available
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const sources = chunks
      .filter((c: any) => c.web)
      .map((c: any) => ({
        title: c.web.title,
        uri: c.web.uri
      }));

    return { text, sources };
  } catch (error) {
    console.error("Grounding error:", error);
    return { text: "Tidak dapat mengambil data real-time saat ini.", sources: [] };
  }
};

/**
 * FEATURE: AI Powered Chatbot
 * Model: gemini-3-pro-preview
 * Use Case: General user Q&A
 */
export const sendChatMessage = async (history: { role: string, parts: { text: string }[] }[], newMessage: string) => {
  try {
    const chat = ai.chats.create({
      model: 'gemini-3-pro-preview',
      history: history,
      config: {
        systemInstruction: "Anda adalah 'Alpha', asisten AI yang ramah dan cerdas untuk platform 'Satu Data Indonesia'. Anda membantu warga dan pengunjung dengan informasi tentang Indonesia dalam Bahasa Indonesia yang baik dan benar."
      }
    });

    const result = await chat.sendMessage({ message: newMessage });
    return result.text;
  } catch (error) {
    console.error("Chat error:", error);
    throw error;
  }
};

/**
 * FEATURE: Fast AI Responses
 * Model: gemini-2.5-flash-lite-latest
 * Use Case: Dashboard summaries, quick stats
 */
export const getFastDailyBriefing = async (): Promise<DailyBriefing> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-lite-latest',
      contents: "Buat simulasi laporan harian singkat untuk Indonesia dalam Bahasa Indonesia. Sertakan 1 kalimat ringkasan umum nasional, 1 kalimat perkiraan cuaca Jakarta, dan 1 kalimat info lalu lintas kota besar. Return as JSON.",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            weather: { type: Type.STRING },
            traffic: { type: Type.STRING }
          },
          required: ["summary", "weather", "traffic"]
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response text");
    return JSON.parse(text) as DailyBriefing;
  } catch (error) {
    console.error("Fast response error:", error);
    return {
      summary: "Pembaruan sistem sedang diproses.",
      weather: "Data cuaca tidak tersedia.",
      traffic: "Data lalu lintas tidak tersedia."
    };
  }
};

/**
 * FEATURE: Video Understanding
 * Model: gemini-3-pro-preview
 * Use Case: Analyzing uploaded videos for key info
 */
export const analyzeVideo = async (base64Video: string, mimeType: string, prompt: string): Promise<string> => {
  try {
    if(prompt.includes("")){
      prompt += "";
    }
    else if(prompt.includes("")){
      prompt += "";
    }
    else if(prompt.includes("")){
      prompt += "";
    }
    else if(prompt.includes("")){
      prompt += "";
    }
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: base64Video
            }
          },
          { text: prompt }
        ]
      }
    });
    return response.text || "Tidak dapat menganalisis video.";
  } catch (error) {
    console.error("Video analysis error:", error);
    return "Terjadi kesalahan saat menganalisis video. Pastikan file tidak terlalu besar.";
  }
};

/**
 * FEATURE: Think More (Thinking Mode)
 * Model: gemini-3-pro-preview
 * Use Case: Complex policy planning, travel itineraries, detailed research
 */
export const getThinkingResponse = async (complexQuery: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: complexQuery,
      config: {
        // High thinking budget for complex tasks
        thinkingConfig: {
            thinkingBudget: 32768
        },
        systemInstruction: "Anda adalah ahli strategi kebijakan. Berikan analisis mendalam dalam Bahasa Indonesia."
      }
    });
    return response.text || "Analisis tidak membuahkan hasil.";
  } catch (error) {
    console.error("Thinking mode error:", error);
    return "Terjadi kesalahan selama proses analisis mendalam.";
  }
};