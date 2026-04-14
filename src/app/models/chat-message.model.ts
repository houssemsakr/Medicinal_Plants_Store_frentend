// src/app/models/chat-message.model.ts
import { DiseaseAnalysis } from './disease-analysis.model';

export interface ChatMessage {
  text: string;           // ← Changer message → text
  isUser: boolean;        // ← Ajouter cette propriété
  timestamp: Date;        // ← Ajouter cette propriété
  image_data?: string;
}

export interface ChatResponse {
  response: string;
  disease_info?: DiseaseAnalysis;
}