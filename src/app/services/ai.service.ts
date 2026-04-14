// src/app/services/ai.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { DiseaseAnalysis } from '../models/disease-analysis.model';
import { ChatResponse } from '../models/chat-message.model';
import { ApiResponse } from '../models/ApiResponse.model';

@Injectable({
  providedIn: 'root'
})
export class AIService {
  // ✅ Utiliser le Gateway Spring Boot
  private gatewayUrl = 'http://localhost:8080/api/v1';

  constructor(private http: HttpClient) {}

  /**
   * Analyser une photo de plante
   */
  analyzePlantImage(file: File): Observable<DiseaseAnalysis> {
    const formData = new FormData();
    formData.append('file', file);
    
    return this.http.post<ApiResponse<DiseaseAnalysis>>(
      `${this.gatewayUrl}/ai/analyze-plant`, 
      formData
    ).pipe(
      map(response => {
        if (response && response.success && response.data) {
          return response.data;
        }
        // En cas d'erreur, retourner un objet par défaut
        return {
          success: false,
          disease_name: "Erreur d'analyse",
          confidence: 0,
          description: response?.message || "L'analyse a échoué",
          recommended_medicines: [],
          message: response?.message || "Erreur inconnue"
        };
      })
    );
  }

  /**
   * Envoyer un message au chatbot
   */
  sendChatMessage(message: string): Observable<ChatResponse> {
    return this.http.post<ApiResponse<ChatResponse>>(
      `${this.gatewayUrl}/ai/chat`, 
      { message }
    ).pipe(
      map(response => {
        if (response && response.success && response.data) {
          return response.data;
        }
        return { response: "Désolé, une erreur s'est produite" };
      })
    );
  }

  /**
   * Obtenir la liste des maladies détectables
   */
  getAvailableDiseases(): Observable<any> {
    return this.http.get<ApiResponse<any>>(`${this.gatewayUrl}/ai/diseases`)
      .pipe(map(response => response?.data || []));
  }

  /**
   * Vérifier si le service IA est disponible (version corrigée)
   */
  checkAIHealth(): Observable<boolean> {
    return this.http.get(`${this.gatewayUrl}/ai/health`).pipe(
      map((response: any) => {
        // Le service IA retourne { status: "healthy", service: "...", version: "..." }
        console.log('AI Health response:', response);
        return response && (response.status === 'healthy' || response.status === true);
      })
    );
  }

  /**
   * Vérifier si le service IA est disponible (alias)
   */
  checkHealth(): Observable<any> {
    return this.http.get(`${this.gatewayUrl}/ai/health`);
  }
}