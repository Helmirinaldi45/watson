import { Modality } from "@google/genai";

export enum Section {
  DASHBOARD = 'Dashboard',
  BUSINESS = 'Business Central',
  GOVERNMENT = 'Public Government',
  ENTERTAINMENT = 'Entertainment',
  PRODUCT = 'Product', // New Feature
  HEALTHCARE = 'Healthcare',
  EDUCATION = 'Education',
  TOURISM = 'Tourism',
  ENVIRONMENT = 'Environment',
  TRANSPORTATION = 'Transportation',
  INCIDENT = 'Incident Catalyst',
  VIDEO_ANALYSIS = 'Video Analysis',
  POLICY_THINKER = 'Policy Thinker'
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
  isError?: boolean;
}

export interface SearchSource {
  title: string;
  uri: string;
}

export interface GroundingResult {
  text: string;
  sources: SearchSource[];
}

export interface DailyBriefing {
  summary: string;
  weather: string;
  traffic: string;
}