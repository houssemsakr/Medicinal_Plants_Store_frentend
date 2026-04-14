import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MedicineSearchComponent } from '../medicine-search/medicine-search.component';
import { MedicineResultComponent } from '../medicine-result/medicine-result.component';
import { PaginationComponent } from '../../pagination/pagination.component';
import { ApiService } from '../../../services/api.service';
import { Medicine, MedicineType } from '../../../models/medicine.model';
import { ApiResponse } from '../../../models/ApiResponse.model';
import { MedicineTypeLabelPipe } from '../../../pipes/pipes/medicine-type-label.pipe';

@Component({
  selector: 'app-medicines',
  standalone: true,
  imports: [
    CommonModule, 
    FormsModule, 
    MedicineSearchComponent, 
    MedicineResultComponent, 
    PaginationComponent,
    MedicineTypeLabelPipe
  ],
  templateUrl: './medicines.component.html',
  styleUrls: ['./medicines.component.css']
})
export class MedicinesComponent implements OnInit {
  medicines: Medicine[] = [];
  filteredMedicines: Medicine[] = [];
  medicineTypes: string[] = [];
  selectedMedicineType: string = '';
  selectedAvailability: string = '';
  currentPage: number = 1;
  medicinesPerPage: number = 12;
  
  // Base URL pour les images
  private readonly baseImageUrl = 'http://localhost:8082/images';

  constructor(
    private apiService: ApiService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.fetchMedicines();
    this.fetchMedicineTypes();
  }

  get isAdmin(): boolean {
    return this.apiService.isAdmin();
  }

  fetchMedicines(): void {
    this.apiService.getAllMedicines().subscribe({
      next: (response: ApiResponse<Medicine[]>) => {
        console.log('Medicines response:', response);
        
        if (response && response.success && response.data && Array.isArray(response.data)) {
          this.medicines = response.data;
          this.filteredMedicines = [...response.data];
        } else {
          console.error('Invalid response structure:', response);
          this.medicines = [];
          this.filteredMedicines = [];
        }
      },
      error: (error) => {
        console.error('Error fetching medicines:', error);
        this.medicines = [];
        this.filteredMedicines = [];
      }
    });
  }

  fetchMedicineTypes(): void {
    this.apiService.getAllMedicineTypes().subscribe({
      next: (response: ApiResponse<string[]>) => {
        if (response.success && response.data) {
          this.medicineTypes = response.data;
        } else {
          // Fallback values
          this.medicineTypes = [
            'FONGICIDE', 'INSECTICIDE', 'BACTERICIDE', 
            'FERTILIZER', 'HERBICIDE', 'BIOSTIMULANT', 'NATURAL_REMEDY'
          ];
        }
      },
      error: (error) => {
        console.error('Error fetching medicine types:', error);
        this.medicineTypes = [
          'FONGICIDE', 'INSECTICIDE', 'BACTERICIDE', 
          'FERTILIZER', 'HERBICIDE', 'BIOSTIMULANT', 'NATURAL_REMEDY'
        ];
      }
    });
  }

  handleSearchResult(results: Medicine[]): void {
    if (results && Array.isArray(results)) {
      this.medicines = results;
      this.applyFilters();
    } else {
      this.medicines = [];
      this.filteredMedicines = [];
    }
    this.currentPage = 1;
  }

  handleMedicineTypeChange(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.selectedMedicineType = select.value;
    this.applyFilters();
  }

  handleAvailabilityChange(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.selectedAvailability = select.value;
    this.applyFilters();
  }

  applyFilters(): void {
    let filtered = [...this.medicines];
    
    // Filter by medicine type
    if (this.selectedMedicineType) {
      filtered = filtered.filter(medicine => medicine.medicineType === this.selectedMedicineType);
    }
    
    // Filter by availability
    if (this.selectedAvailability === 'available') {
      filtered = filtered.filter(medicine => medicine.stockQuantity > 0 && medicine.isAvailable);
    } else if (this.selectedAvailability === 'outOfStock') {
      filtered = filtered.filter(medicine => medicine.stockQuantity === 0 || !medicine.isAvailable);
    }
    
    this.filteredMedicines = filtered;
    this.currentPage = 1;
  }

  getMedicinePhotoUrl(medicine: Medicine): string {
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
    imgElement.src = 'assets/images/default-medicine.jpg';
  }

  get indexOfLastMedicine(): number {
    return this.currentPage * this.medicinesPerPage;
  }

  get indexOfFirstMedicine(): number {
    return this.indexOfLastMedicine - this.medicinesPerPage;
  }

  get currentMedicines(): Medicine[] {
    if (!this.filteredMedicines || !Array.isArray(this.filteredMedicines)) {
      return [];
    }
    return this.filteredMedicines.slice(this.indexOfFirstMedicine, this.indexOfLastMedicine);
  }

  paginate(pageNumber: number): void {
    this.currentPage = pageNumber;
  }

  onEditMedicine(medicineId: string): void {
    this.router.navigate([`/admin/edit-medicine/${medicineId}`]);
  }

  onDeleteMedicine(medicine: Medicine): void {
    if (confirm(`Are you sure you want to delete "${medicine.name}"? This action cannot be undone.`)) {
      this.apiService.deleteMedicine(medicine.id).subscribe({
        next: (response: ApiResponse<void>) => {
          if (response.success) {
            // Remove from local arrays
            this.medicines = this.medicines.filter(m => m.id !== medicine.id);
            this.applyFilters();
          } else {
            alert(response.message || 'Failed to delete medicine');
          }
        },
        error: (error) => {
          console.error('Error deleting medicine:', error);
          alert(error.error?.message || error.message || 'Failed to delete medicine');
        }
      });
    }
  }

  onViewMedicineDetails(medicineId: string): void {
    this.router.navigate([`/medicines/${medicineId}`]);
  }

  onPurchaseMedicine(medicineId: string): void {
    if (this.apiService.isAuthenticated()) {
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