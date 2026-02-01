
import { GoogleGenAI } from "@google/genai";
import { MultiModalInput, ChatMessage } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export interface AgentContext {
  systemPrompt: string;
  mainTaskDescription?: string;
  pdfContext?: string;
}

export const generateContent = async (
  context: string | AgentContext,
  inputs: MultiModalInput,
  chatHistory: ChatMessage[] = []
): Promise<{ text: string, usage: number }> => {
  try {
    const parts: any[] = [];
    let systemInstruction = '';

    if (typeof context === 'string') {
      systemInstruction = context;
    } else {
      systemInstruction = context.systemPrompt;
      if (context.mainTaskDescription) {
        systemInstruction += `\n\nPrimary Objective: ${context.mainTaskDescription}`;
      }
      
      if (context.pdfContext) {
        parts.push({
          inlineData: {
            mimeType: 'application/pdf',
            data: context.pdfContext
          }
        });
      }
    }

    if (inputs.videoData) {
      parts.push({ inlineData: { mimeType: 'video/mp4', data: inputs.videoData } });
    }
    if (inputs.imageData) {
      parts.push({ inlineData: { mimeType: 'image/jpeg', data: inputs.imageData } });
    }
    if (inputs.audioData) {
      parts.push({ inlineData: { mimeType: 'audio/mp3', data: inputs.audioData } });
    }
    if (inputs.docData) {
      parts.push({ text: `[DOC]: ${inputs.docData}\n` });
    }
    if (inputs.codeData) {
      parts.push({ text: `[CODE]: ${inputs.codeData}\n` });
    }

    chatHistory.forEach(msg => {
      parts.push({ text: `${msg.role === 'user' ? 'User' : 'Assistant'}: ${msg.content}\n` });
    });

    if (inputs.textData) {
      parts.push({ text: inputs.textData });
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      config: {
        systemInstruction: systemInstruction + "\nRespond in a helpful manner. If the user has a disability, be extra patient and descriptive.",
      },
      contents: { parts }
    });

    const resultText = response.text || "No response generated.";
    const usage = Math.ceil((JSON.stringify(parts).length + resultText.length) / 4);

    return { text: resultText, usage };

  } catch (error) {
    console.error("Gemini Generation Error:", error);
    throw new Error("Failed to process inputs. Please check your connection and input types.");
  }
};
