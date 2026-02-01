import { GoogleGenAI, Type, Modality } from "@google/genai";
import { LessonContent, StageType } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Audio Helper
function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

/**
 * Generates a lesson based on stage and level.
 */
export const generateLesson = async (stage: StageType, level: number): Promise<LessonContent> => {
  let prompt = "";
  let schema = null;

  // Schema definition helper
  const baseSchema = {
    type: Type.OBJECT,
    properties: {
      question: { type: Type.STRING, description: "The instruction or question text." },
      targetText: { type: Type.STRING, description: "The correct answer text or text to speak." },
      context: { type: Type.STRING, description: "Reading passage if applicable." },
      options: { 
        type: Type.ARRAY, 
        items: { type: Type.STRING },
        description: "Multiple choice options if applicable."
      },
      correctOptionIndex: { type: Type.INTEGER, description: "Index of correct option (0-3)." },
    },
    required: ['question']
  };

  if (stage === 'speaking') {
    prompt = `Generate a single English speaking exercise for Level ${level} (1 is beginner, 100 is advanced/native).
    Return a JSON object with 'question' (e.g. "Say this sentence:") and 'targetText' (the sentence they must read aloud).
    Level 1 example: "Hello, how are you?"
    Level 100 example: "The proliferation of digital technology has fundamentally altered social dynamics."`;
  } else if (stage === 'listening') {
    prompt = `Generate a single English listening dictation exercise for Level ${level} (1 is beginner, 100 is advanced).
    Return a JSON object with 'targetText' (the sentence they will hear) and 'question' set to "Type what you hear".`;
  } else if (stage === 'reading') {
    prompt = `Generate a single English reading comprehension exercise for Level ${level}.
    Return a JSON object with:
    - 'context': A short passage of text appropriate for the level.
    - 'question': A question about the passage.
    - 'options': An array of 4 possible answers.
    - 'correctOptionIndex': The index of the correct answer (0-3).`;
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: baseSchema,
        temperature: 0.7,
      }
    });

    const text = response.text;
    if (!text) throw new Error("Empty response");
    const data = JSON.parse(text);
    
    return {
      id: Date.now().toString(),
      type: stage,
      level,
      ...data
    };

  } catch (error) {
    console.error("Error generating lesson:", error);
    // Fallback for demo stability
    return {
      id: "fallback",
      type: stage,
      level,
      question: "Error generating lesson. Say 'Hello World'",
      targetText: "Hello World",
      options: ["Error", "Retry", "Wait", "Skip"],
      correctOptionIndex: 0
    };
  }
};

/**
 * Text to Speech for Listening and Speaking feedback
 */
export const playAudio = async (text: string): Promise<void> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' }, 
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    
    if (!base64Audio) throw new Error("No audio data received");

    const outputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    const outputNode = outputAudioContext.createGain();
    
    const audioBuffer = await decodeAudioData(
      decode(base64Audio),
      outputAudioContext,
      24000,
      1,
    );

    const source = outputAudioContext.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(outputNode);
    outputNode.connect(outputAudioContext.destination);
    source.start();

  } catch (error) {
    console.error("TTS Error:", error);
    const utterance = new SpeechSynthesisUtterance(text);
    window.speechSynthesis.speak(utterance);
  }
};