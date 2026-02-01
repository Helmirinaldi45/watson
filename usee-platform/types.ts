
import { LucideIcon } from 'lucide-react';

export enum ToolId {
  TRANSLATOR = 'TRANSLATOR',
  GRAMMAR = 'GRAMMAR',
  PARAPHRASE = 'PARAPHRASE',
  PLAGIARISM = 'PLAGIARISM',
  CITATION = 'CITATION',
  PPT_GEN = 'PPT_GEN',
  RESUME = 'RESUME',
  LETTER_CASE = 'LETTER_CASE',
  COVER_LETTER = 'COVER_LETTER',
  PROPOSAL = 'PROPOSAL',
  CONTRACT = 'CONTRACT',
  LEGAL_LETTER = 'LEGAL_LETTER',
  COMPLIANCE = 'COMPLIANCE',
  PRODUCT_POLICY = 'PRODUCT_POLICY',
  WORDPRESS = 'WORDPRESS'
}

export interface ToolDef {
  id: ToolId;
  name: string;
  icon: any;
  description: string;
  systemPrompt: string;
}

export interface CustomAgent {
  id: string;
  name: string;
  description: string;
  systemPrompt: string;
  price: number;
  author: string;
  cloudRunUrl: string; // Simulated deployment URL
  isOwned?: boolean; // If the current user owns/created it
  mainTaskDescription?: string;
  pdfContext?: string;
  type?: string;
}

export interface MultiModalInput {
  videoData?: string; // base64
  imageData?: string; // base64
  audioData?: string; // base64
  textData?: string;
  docData?: string;
  codeData?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: number;
}

export interface BillingState {
  tokensRemaining: number;
  totalSpent: number;
  earnings: number;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatarUrl: string;
}
