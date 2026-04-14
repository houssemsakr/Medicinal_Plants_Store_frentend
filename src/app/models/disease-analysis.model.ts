// src/app/models/disease-analysis.model.ts
export interface Treatment {
  name: string;
  type: string;
  description: string;
}

export interface DiseaseAnalysis {
  success: boolean;
  disease_name: string;
  confidence: number;
  description: string;
  causes?: string;
  recommended_medicines: Treatment[];
  prevention?: string;
  features?: {
    brown_percentage: number;
    white_percentage: number;
    yellow_percentage: number;
    rust_percentage: number;
    texture_variance: number;
  };
  message: string;
  error?: string;
}