import { Component, Input } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from '../../../services/api.service';
import { Medicine } from '../../../models/medicine.model';
import { CommonModule } from '@angular/common';
import { MedicineTypeLabelPipe } from '../../../pipes/pipes/medicine-type-label.pipe';

@Component({
  selector: 'app-medicine-result',
  standalone: true,
  imports: [CommonModule, MedicineTypeLabelPipe],
  templateUrl: './medicine-result.component.html',
  styleUrls: ['./medicine-result.component.css']
})
export class MedicineResultComponent {
  @Input() medicineSearchResults: Medicine[] = [];

  // Base URL pour les images
  private readonly baseImageUrl = 'http://localhost:8082/images';

  constructor(
    private router: Router,
    private apiService: ApiService
  ) {}

  get isAdmin(): boolean {
    return this.apiService.isAdmin();
  }

  get isAuthenticated(): boolean {
    return this.apiService.isAuthenticated();
  }

  getMedicinePhotoUrl(medicine: Medicine): string {
    if (medicine.photoUrl) {
      if (medicine.photoUrl.startsWith('http')) {
        return medicine.photoUrl;
      }
      return `${this.baseImageUrl}/${medicine.photoUrl}`;
    }
    return 'assets/images/default-medicine.jpg';
  }

  handleImageError(event: Event): void {
    const imgElement = event.target as HTMLImageElement;
    imgElement.src = 'assets/images/default-medicine.jpg';
  }

  onEditMedicine(medicineId: string): void {
    this.router.navigate([`/admin/edit-medicine/${medicineId}`]);
  }

  onViewMedicineDetails(medicineId: string): void {
    // Si authentifié, aller directement à la page des détails
    if (this.isAuthenticated) {
      this.router.navigate([`/medicines/${medicineId}`]);
    } else {
      // Si non authentifié, rediriger vers la page de login
      this.router.navigate(['/login'], { 
        queryParams: { 
          returnUrl: `/medicines/${medicineId}` 
        }
      });
    }
  }

  onPurchaseMedicine(medicineId: string): void {
    if (this.isAuthenticated) {
      this.router.navigate([`/checkout/${medicineId}`]);
    } else {
      this.router.navigate(['/login'], { 
        queryParams: { 
          returnUrl: `/checkout/${medicineId}` 
        }
      });
    }
  }
}