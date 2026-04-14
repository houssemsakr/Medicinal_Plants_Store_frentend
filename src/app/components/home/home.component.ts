import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { Medicine } from '../../models/medicine.model';
import { ApiService } from '../../services/api.service';
import { ApiResponse } from '../../models/ApiResponse.model';
import { MedicineTypeLabelPipe } from '../../pipes/pipes/medicine-type-label.pipe';
import { MedicineSearchComponent } from '../medicine/medicine-search/medicine-search.component';
import { MedicineResultComponent } from '../medicine/medicine-result/medicine-result.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule, 
    RouterLink, 
    MedicineTypeLabelPipe,
    MedicineSearchComponent,
    MedicineResultComponent
  ],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent implements OnInit {
  medicineSearchResults: Medicine[] = [];
  featuredProducts: Medicine[] = [];
  isLoadingFeatured: boolean = false;
  
  // Base URL pour les images
  private readonly baseImageUrl = 'http://localhost:8082/images';
  // Image par défaut
  private readonly defaultImageUrl = 'assets/images/default-medicine.jpg';

  constructor(
    private apiService: ApiService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadFeaturedProducts();
  }

  loadFeaturedProducts(): void {
    this.isLoadingFeatured = true;
    
    // Récupérer les médicaments disponibles et prendre les 6 premiers
    this.apiService.getAvailableMedicines().subscribe({
      next: (response: ApiResponse<Medicine[]>) => {
        this.isLoadingFeatured = false;
        
        if (response && response.success && response.data) {
          // Prendre les 6 premiers médicaments disponibles
          this.featuredProducts = response.data.slice(0, 6);
          console.log('Featured products loaded:', this.featuredProducts.length);
        } else {
          console.error('Failed to load featured products');
          this.featuredProducts = [];
        }
      },
      error: (error) => {
        this.isLoadingFeatured = false;
        console.error('Error loading featured products:', error);
        this.featuredProducts = [];
      }
    });
  }

  onSearchResult(results: Medicine[]): void {
    this.medicineSearchResults = results;
    console.log('Search results received:', results.length);
  }

  getMedicinePhotoUrl(medicine: Medicine): string {
    // Si pas de photo URL, retourner l'image par défaut
    if (!medicine.photoUrl) {
      return this.defaultImageUrl;
    }
    
    // Si l'URL est déjà complète (http), l'utiliser directement
    if (medicine.photoUrl.startsWith('http')) {
      return medicine.photoUrl;
    }
    
    // Sinon, construire l'URL complète avec le base URL
    return `${this.baseImageUrl}/${medicine.photoUrl}`;
  }

  handleImageError(event: Event): void {
    const imgElement = event.target as HTMLImageElement;
    // Remplacer par l'image par défaut en cas d'erreur de chargement
    imgElement.src = this.defaultImageUrl;
  }

  viewMedicineDetails(medicineId: string): void {
    this.router.navigate([`/medicines/${medicineId}`]);
  }
}