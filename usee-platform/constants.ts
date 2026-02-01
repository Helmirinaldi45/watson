
import { ToolId, ToolDef, CustomAgent } from './types';
import { 
  Languages, CheckCheck, RefreshCw, AlertTriangle, Quote, MonitorPlay, 
  FileText, Briefcase, FileSignature, Scale, ShieldCheck, Shield, Globe, 
  Code
} from 'lucide-react';

export const PRICING_TIERS = [
  { tokens: 1000000, price: 25000, label: '1 Million Tokens' },
  { tokens: 2000000, price: 40000, label: '2 Million Tokens' },
  { tokens: 5000000, price: 75000, label: '5 Million Tokens' },
];

export const INITIAL_TOKENS = 100000; // Free starter

export const TOOLS: ToolDef[] = [
  {
    id: ToolId.TRANSLATOR,
    name: 'Translator',
    icon: Languages,
    description: 'Translate documents or multi-media into various languages.',
    systemPrompt: 'You are a professional translator. Translate the provided context (video/audio/text) accurately into the target language requested by the user. If no language is specified, ask or default to English/Indonesian.'
  },
  {
    id: ToolId.GRAMMAR,
    name: 'Grammar Fixer',
    icon: CheckCheck,
    description: 'Correct grammar, spelling, and punctuation errors.',
    systemPrompt: 'You are an expert editor. Correct all grammar, spelling, and punctuation errors in the provided content. Maintain the original tone but ensure perfect syntax.'
  },
  {
    id: ToolId.PARAPHRASE,
    name: 'Paraphraser',
    icon: RefreshCw,
    description: 'Rewrite content with different styles and tones.',
    systemPrompt: 'You are a paraphrasing expert. Rewrite the provided text to be unique, engaging, and clear, while retaining the original meaning.'
  },
  {
    id: ToolId.PLAGIARISM,
    name: 'Plagiarism Checker (AI)',
    icon: AlertTriangle,
    description: 'Analyze content uniqueness and originality using AI.',
    systemPrompt: 'Analyze the provided text for potential plagiarism risks. Identify common phrases, cliches, or segments that look like generic copy-paste. Note: As an AI, I can only estimate originality based on training data, not live web search.'
  },
  {
    id: ToolId.CITATION,
    name: 'Citation Generator',
    icon: Quote,
    description: 'Generate citations in APA, MLA, Chicago formats, etc.',
    systemPrompt: 'Generate accurate citations (APA, MLA, Chicago, etc.) for the provided information sources.'
  },
  {
    id: ToolId.PPT_GEN,
    name: 'PPT Generator',
    icon: MonitorPlay,
    description: 'Create PowerPoint presentation structure and content.',
    systemPrompt: 'Create a comprehensive outline and slide content for a PowerPoint presentation based on the inputs. Format as: Slide X: [Title] - [Bullet Points] - [Speaker Notes].'
  },
  {
    id: ToolId.RESUME,
    name: 'Resume Builder',
    icon: FileText,
    description: 'Create a professional CV/Resume from raw data.',
    systemPrompt: 'Create a professional, ATS-friendly resume based on the input career history and skills.'
  },
  {
    id: ToolId.LETTER_CASE,
    name: 'Letter Case / Business Case',
    icon: Briefcase,
    description: 'Create business case studies or formal letters.',
    systemPrompt: 'Draft a detailed business case study or formal professional letter based on the inputs.'
  },
  {
    id: ToolId.COVER_LETTER,
    name: 'Cover Letter',
    icon: FileSignature,
    description: 'Write persuasive job application letters.',
    systemPrompt: 'Write a persuasive cover letter tailored to the job description and candidate profile provided.'
  },
  {
    id: ToolId.PROPOSAL,
    name: 'Business Proposal',
    icon: FileText,
    description: 'Comprehensive and convincing business proposals.',
    systemPrompt: 'Draft a comprehensive business proposal including Executive Summary, Problem, Solution, Pricing, and Timeline.'
  },
  {
    id: ToolId.CONTRACT,
    name: 'Business Contract',
    icon: FileSignature,
    description: 'Draft legal business contracts.',
    systemPrompt: 'Draft a formal business contract. Include clear terms, conditions, liabilities, and scope. Disclaimer: AI is not a lawyer.'
  },
  {
    id: ToolId.LEGAL_LETTER,
    name: 'Legal Letter',
    icon: Scale,
    description: 'Formal legal letters (Summons, Notices).',
    systemPrompt: 'Draft a formal legal letter (e.g., Cease and Desist, Demand Letter) using appropriate legal terminology.'
  },
  {
    id: ToolId.COMPLIANCE,
    name: 'Compliance Policy',
    icon: ShieldCheck,
    description: 'Corporate compliance policies and guidelines.',
    systemPrompt: 'Create a corporate compliance policy based on the industry and requirements provided.'
  },
  {
    id: ToolId.PRODUCT_POLICY,
    name: 'Product Policy',
    icon: Shield,
    description: 'Terms & Conditions and product privacy policies.',
    systemPrompt: 'Draft a Product Policy, Terms of Service, or Privacy Policy for the described product.'
  },
  {
    id: ToolId.WORDPRESS,
    name: 'WordPress AI Automation',
    icon: Globe,
    description: 'Generate WP Theme & Cloud Run Deploy Script.',
    systemPrompt: 'You are a Full Stack DevOps Engineer. 1. Generate a custom WordPress Theme structure (functions.php, style.css). 2. Create a Dockerfile for WordPress. 3. Provide a Google Cloud Run deployment script (gcloud commands) to deploy this container. Chain all steps together.'
  },
];

export const INITIAL_MARKET_AGENTS: CustomAgent[] = [
  {
    id: 'agent-001',
    name: 'Python Tutor Pro',
    description: 'A dedicated agent that explains Python code in simple terms and generates practice exercises.',
    systemPrompt: 'You are a patient Python programming tutor. Explain concepts clearly, provide code examples, and create mini-exercises for the user.',
    price: 5000,
    author: 'CodeMaster_Dev',
    cloudRunUrl: 'https://python-tutor-svc-x92ks.a.run.app',
    isOwned: false
  },
  {
    id: 'agent-002',
    name: 'SEO Blog Writer',
    description: 'Generates high-ranking SEO blog posts with keyword optimization strategies.',
    systemPrompt: 'You are an SEO expert copywriter. Write engaging blog posts that include the provided keywords naturally. Structure with H1, H2, H3 tags.',
    price: 12000,
    author: 'ContentKing',
    cloudRunUrl: 'https://seo-writer-svc-p21la.a.run.app',
    isOwned: false
  }
];
