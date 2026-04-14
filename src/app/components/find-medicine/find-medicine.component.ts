import { Component, OnInit, OnDestroy, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { AIService } from '../../services/ai.service';
import { Medicine } from '../../../app/models/medicine.model';
import { Router } from '@angular/router';
import { MedicineTypeLabelPipe } from '../../pipes/pipes/medicine-type-label.pipe';
import { Nl2brPipe } from '../../pipes/nl2br.pipe';
import { ChatMessage, ChatResponse } from '../../models/chat-message.model';
import { DiseaseAnalysis } from '../../models/disease-analysis.model';

@Component({
  selector: 'app-find-medicine',
  standalone: true,
  imports: [
    CommonModule, 
    FormsModule, 
    MedicineTypeLabelPipe,
    Nl2brPipe
  ],
  templateUrl: './find-medicine.component.html',
  styleUrls: ['./find-medicine.component.css']
})
export class FindMedicineComponent implements OnInit, OnDestroy {
  
  @ViewChild('chatMessages') private chatMessagesContainer!: ElementRef;
  
  messages: ChatMessage[] = [];
  userInput: string = '';
  isTyping: boolean = false;
  
  selectedFile: File | null = null;
  previewUrl: string | null = null;
  isAnalyzing: boolean = false;
  
  analysisResult: DiseaseAnalysis | null = null;
  recommendedMedicines: Medicine[] = [];
  allMedicines: Medicine[] = [];
  
  private readonly baseImageUrl = 'http://localhost:8082/images';
  
  constructor(
    private apiService: ApiService,
    private aiService: AIService,
    private router: Router
  ) {}
  
  ngOnInit(): void {
    this.loadAllMedicines();
    this.addWelcomeMessage();
    this.checkAIService();
  }
  
  ngOnDestroy(): void {
    if (this.previewUrl) {
      URL.revokeObjectURL(this.previewUrl);
    }
  }
  
  getMedicineImageUrl(medicine: Medicine): string {
    if (!medicine.photoUrl) {
      return 'assets/images/default-medicine.jpg';
    }
    if (medicine.photoUrl.startsWith('http')) {
      return medicine.photoUrl;
    }
    return `${this.baseImageUrl}/${medicine.photoUrl}`;
  }
  
  handleImageError(event: Event): void {
    const imgElement = event.target as HTMLImageElement;
    if (imgElement) {
      imgElement.src = 'assets/images/default-medicine.jpg';
    }
  }
  
  private scrollToBottom(): void {
    setTimeout(() => {
      if (this.chatMessagesContainer) {
        this.chatMessagesContainer.nativeElement.scrollTop = 
          this.chatMessagesContainer.nativeElement.scrollHeight;
      }
    }, 100);
  }
  
  loadAllMedicines(): void {
    this.apiService.getAllMedicines().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.allMedicines = response.data;
          console.log(`✅ ${this.allMedicines.length} médicaments chargés`);
        }
      },
      error: (err) => {
        console.error('Error loading medicines:', err);
        this.messages.push({
          text: "⚠️ Impossible de charger la liste des médicaments. Vérifiez que le Medicine Service est démarré.",
          isUser: false,
          timestamp: new Date()
        });
      }
    });
  }
  
  addWelcomeMessage(): void {
    this.messages.push({
      text: "Bonjour ! Je suis votre assistant jardinier. 📸 Prenez une photo de votre plante malade ou décrivez les symptômes, et je vous aiderai à trouver le traitement approprié !",
      isUser: false,
      timestamp: new Date()
    });
    this.scrollToBottom();
  }
  
  sendMessage(): void {
    if (!this.userInput.trim()) return;
    
    this.messages.push({
      text: this.userInput,
      isUser: true,
      timestamp: new Date()
    });
    
    this.scrollToBottom();
    
    const userMessage = this.userInput;
    this.userInput = '';
    this.isTyping = true;
    
    this.aiService.sendChatMessage(userMessage).subscribe({
      next: (response: ChatResponse) => {
        this.isTyping = false;
        this.messages.push({
          text: response.response,
          isUser: false,
          timestamp: new Date()
        });
        this.scrollToBottom();
      },
      error: (error) => {
        this.isTyping = false;
        console.error('Chat error:', error);
        this.messages.push({
          text: "Désolé, je rencontre des difficultés techniques. Veuillez réessayer.",
          isUser: false,
          timestamp: new Date()
        });
        this.scrollToBottom();
      }
    });
  }
  
  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.selectedFile = input.files[0];
      
      if (this.previewUrl) {
        URL.revokeObjectURL(this.previewUrl);
      }
      this.previewUrl = URL.createObjectURL(this.selectedFile);
      
      this.messages.push({
        text: "📷 J'ai téléchargé une photo de ma plante. Peux-tu l'analyser ?",
        isUser: true,
        timestamp: new Date()
      });
      this.scrollToBottom();
    }
  }
  
  checkAIService(): void {
    this.aiService.checkAIHealth().subscribe({
      next: (isHealthy) => {
        if (!isHealthy) {
          this.messages.push({
            text: "⚠️ Le service d'analyse IA n'est pas disponible. Veuillez contacter l'administrateur.",
            isUser: false,
            timestamp: new Date()
          });
        } else {
          console.log('✅ AI Service is healthy');
        }
      },
      error: (error) => {
        console.error('AI Service health check error:', error);
        this.messages.push({
          text: "⚠️ Impossible de contacter le service d'analyse IA. Vérifiez que le service est démarré sur le port 8000.",
          isUser: false,
          timestamp: new Date()
        });
      }
    });
  }
  
  analyzePlant(): void {
    if (!this.selectedFile) {
      this.messages.push({
        text: "Veuillez d'abord sélectionner une photo.",
        isUser: false,
        timestamp: new Date()
      });
      return;
    }
    
    this.isAnalyzing = true;
    this.analysisResult = null;
    this.recommendedMedicines = [];
    
    // Message d'attente
    const waitingMsgIndex = this.messages.length;
    this.messages.push({
      text: "🔬 Je suis en train d'analyser votre photo... Cela peut prendre quelques secondes.",
      isUser: false,
      timestamp: new Date()
    });
    this.scrollToBottom();
    
    this.aiService.analyzePlantImage(this.selectedFile).subscribe({
      next: (analysis: DiseaseAnalysis) => {
        this.isAnalyzing = false;
        
        // Retirer le message d'attente
        this.messages.pop();
        
        if (analysis && analysis.success !== false && analysis.disease_name !== "Erreur d'analyse") {
          this.analysisResult = analysis;
          
          // Construire le message de résultat
          let botMessage = `🔍 **Analyse terminée !**\n\n`;
          botMessage += `🌿 **Diagnostic :** ${analysis.disease_name}\n`;
          botMessage += `📊 **Confiance :** ${analysis.confidence}%\n`;
          botMessage += `📝 **Description :** ${analysis.description}\n`;
          
          if (analysis.causes) {
            botMessage += `\n⚠️ **Causes possibles :** ${analysis.causes}\n`;
          }
          
          botMessage += `\n💊 **Traitements recommandés :**\n`;
          analysis.recommended_medicines.forEach((m: any, index: number) => {
            botMessage += `${index + 1}. **${m.name}** (${m.type}) : ${m.description}\n`;
          });
          
          if (analysis.prevention) {
            botMessage += `\n🌿 **Prévention :** ${analysis.prevention}`;
          }
          
          this.messages.push({
            text: botMessage,
            isUser: false,
            timestamp: new Date()
          });
          
          // Rechercher les médicaments correspondants
          this.findMatchingMedicines(analysis.recommended_medicines);
          
        } else {
          this.messages.push({
            text: `❌ ${analysis?.message || "L'analyse n'a pas pu être complétée. Veuillez réessayer avec une meilleure photo."}`,
            isUser: false,
            timestamp: new Date()
          });
        }
        
        this.scrollToBottom();
      },
      error: (error) => {
        this.isAnalyzing = false;
        this.messages.pop(); // Retirer le message d'attente
        
        console.error('Analysis error:', error);
        
        let errorMessage = "❌ Désolé, l'analyse de l'image a échoué.\n\n";
        
        if (error.status === 0) {
          errorMessage += "Le service IA n'est pas accessible. Vérifiez qu'il est démarré :\n";
          errorMessage += "• AI Service sur http://localhost:8000\n";
          errorMessage += "• API Gateway sur http://localhost:8080";
        } else if (error.status === 500) {
          errorMessage += "Erreur interne du service. Veuillez réessayer.";
        } else {
          errorMessage += `Erreur: ${error.message || "Veuillez réessayer avec une meilleure photo."}`;
        }
        
        this.messages.push({
          text: errorMessage,
          isUser: false,
          timestamp: new Date()
        });
        this.scrollToBottom();
      }
    });
  }
  
// find-medicine.component.ts

findMatchingMedicines(recommended: any[]): void {
  console.log('🔍 Recherche médicaments pour:', recommended);
  console.log('📦 Tous les médicaments disponibles:', this.allMedicines);
  
  if (!recommended || recommended.length === 0) {
    console.log('❌ Aucun traitement recommandé');
    this.recommendedMedicines = [];
    return;
  }
  
  // Extraire les noms et types des traitements recommandés
  const recommendedNames = recommended.map(m => m.name.toLowerCase().trim());
  const recommendedTypes = recommended.map(m => m.type);
  
  console.log('🔍 Noms recherchés:', recommendedNames);
  console.log('🔍 Types recherchés:', recommendedTypes);
  
  // Méthode 1: Recherche par nom (correspondance exacte ou partielle)
  let matched = this.allMedicines.filter(medicine => {
    const medicineName = medicine.name.toLowerCase().trim();
    return recommendedNames.some(recName => 
      medicineName === recName || 
      medicineName.includes(recName) || 
      recName.includes(medicineName)
    );
  });
  
  console.log('📊 Résultats par nom:', matched.length);
  
  // Méthode 2: Si rien trouvé, chercher par type
  if (matched.length === 0) {
    console.log('🔄 Aucun résultat par nom, recherche par type...');
    matched = this.allMedicines.filter(medicine => 
      recommendedTypes.includes(medicine.medicineType)
    );
    console.log('📊 Résultats par type:', matched.length);
  }
  
  // Méthode 3: Si toujours rien, montrer tous les médicaments disponibles
  if (matched.length === 0) {
    console.log('🔄 Aucun résultat, affichage de tous les médicaments...');
    matched = this.allMedicines.filter(m => m.isAvailable).slice(0, 6);
  }
  
  // Filtrer les médicaments disponibles et limiter à 6
  this.recommendedMedicines = matched
    .filter(m => m.isAvailable !== false)
    .slice(0, 6);
  
  console.log('✅ Médicaments recommandés final:', this.recommendedMedicines.length);
  
  if (this.recommendedMedicines.length === 0) {
    this.messages.push({
      text: "⚠️ Aucun médicament trouvé dans notre catalogue pour cette maladie. Veuillez consulter un spécialiste.",
      isUser: false,
      timestamp: new Date()
    });
  }
}
  
  viewMedicineDetails(medicineId: string): void {
    this.router.navigate(['/medicines', medicineId]);
  }
  
  clearAnalysis(): void {
    this.analysisResult = null;
    this.recommendedMedicines = [];
    this.selectedFile = null;
    if (this.previewUrl) {
      URL.revokeObjectURL(this.previewUrl);
      this.previewUrl = null;
    }
  }
  
  formatTimestamp(date: Date): string {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
}