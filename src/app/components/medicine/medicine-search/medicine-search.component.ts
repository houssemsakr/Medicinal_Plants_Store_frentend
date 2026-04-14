import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../services/api.service';
import { Medicine, MedicineType } from '../../../models/medicine.model';
import { MedicineTypeLabelPipe } from '../../../pipes/pipes/medicine-type-label.pipe';

@Component({
  selector: 'app-medicine-search',
  standalone: true,
  imports: [CommonModule, FormsModule, MedicineTypeLabelPipe], // Ajout du pipe ici
  templateUrl: './medicine-search.component.html',
  styleUrls: ['./medicine-search.component.css']
})
export class MedicineSearchComponent implements OnInit {
  @Output() searchResult = new EventEmitter<Medicine[]>();
  
  medicineName: string = '';
  medicineType: string = '';
  minPrice: number | null = null;
  maxPrice: number | null = null;
  manufacturer: string = '';
  medicineTypes: string[] = [];
  error: string = '';
  private errorTimeout: any;

  constructor(private apiService: ApiService) {}

  ngOnInit(): void {
    this.fetchMedicineTypes();
  }

  fetchMedicineTypes(): void {
    this.apiService.getAllMedicineTypes().subscribe({
      next: (response) => {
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
        // Set fallback values
        this.medicineTypes = [
          'FONGICIDE', 'INSECTICIDE', 'BACTERICIDE', 
          'FERTILIZER', 'HERBICIDE', 'BIOSTIMULANT', 'NATURAL_REMEDY'
        ];
      }
    });
  }

  showError(message: string, timeout: number = 5000): void {
    this.error = message;
    if (this.errorTimeout) {
      clearTimeout(this.errorTimeout);
    }
    this.errorTimeout = setTimeout(() => {
      this.error = '';
    }, timeout);
  }

  handleInternalSearch(): void {
    // Si aucun critère de recherche n'est saisi, ne pas faire de recherche
    if (!this.medicineName && !this.medicineType && !this.minPrice && !this.maxPrice && !this.manufacturer) {
      this.showError('Please enter at least one search criteria');
      return;
    }

    // Validation des prix
    if (this.minPrice !== null && this.minPrice < 0) {
      this.showError('Minimum price cannot be negative');
      return;
    }
    
    if (this.maxPrice !== null && this.maxPrice < 0) {
      this.showError('Maximum price cannot be negative');
      return;
    }
    
    if (this.minPrice !== null && this.maxPrice !== null && this.minPrice > this.maxPrice) {
      this.showError('Minimum price cannot be greater than maximum price');
      return;
    }

    this.apiService.searchMedicines(
      this.medicineType || undefined,
      this.minPrice !== null ? this.minPrice : undefined,
      this.maxPrice !== null ? this.maxPrice : undefined,
      this.manufacturer || undefined,
      true // Seulement les médicaments disponibles
    ).subscribe({
      next: (response: any) => {
        if (response && response.success && response.data) {
          if (response.data.length === 0) {
            this.showError('No medicines found matching your criteria.');
            this.searchResult.emit([]);
            return;
          }
          this.searchResult.emit(response.data);
          this.error = '';
        } else {
          this.showError(response.message || 'Error occurred while searching');
          this.searchResult.emit([]);
        }
      },
      error: (error) => {
        console.error('Search error:', error);
        this.showError(error.error?.message || 'Unknown error occurred during search');
        this.searchResult.emit([]);
      }
    });
  }

  resetSearch(): void {
    this.medicineName = '';
    this.medicineType = '';
    this.minPrice = null;
    this.maxPrice = null;
    this.manufacturer = '';
    this.searchResult.emit([]);
    this.error = '';
  }
}