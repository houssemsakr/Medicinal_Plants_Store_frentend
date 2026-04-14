import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../../../services/api.service';
import { Medicine, MedicineType } from '../../../models/medicine.model';
import { MedicineAvailability } from '../../../models/medicine-availability.model';
import { ApiResponse } from '../../../models/ApiResponse.model';
import { MedicineTypeLabelPipe } from '../../../pipes/pipes/medicine-type-label.pipe';

@Component({
  selector: 'app-edit-medicine',
  standalone: true,
  imports: [CommonModule, FormsModule, MedicineTypeLabelPipe],
  templateUrl: './edit-medicine.component.html',
  styleUrls: ['./edit-medicine.component.css']
})
export class EditMedicineComponent implements OnInit, OnDestroy {
  medicineId: string;
  medicineDetails: Medicine | null = null;
  statistics: MedicineAvailability | null = null;
  error: string | null = null;
  success: string | null = null;
  private messageTimeout: any;

  // File upload
  file: File | null = null;
  preview: string | null = null;

  // Medicine types
  medicineTypes: string[] = [];

  // Base URL pour les images
  private readonly baseImageUrl = 'http://localhost:8082/images';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private apiService: ApiService
  ) {
    this.medicineId = this.route.snapshot.paramMap.get('id') || '';
  }

  ngOnInit(): void {
    this.fetchMedicineTypes();
    this.fetchMedicineDetails();
    this.fetchMedicineStatistics();
  }

  ngOnDestroy(): void {
    if (this.messageTimeout) {
      clearTimeout(this.messageTimeout);
    }
    if (this.preview) {
      URL.revokeObjectURL(this.preview);
    }
  }

  fetchMedicineTypes(): void {
    this.apiService.getAllMedicineTypes().subscribe({
      next: (response: ApiResponse<string[]>) => {
        if (response.success && response.data) {
          this.medicineTypes = response.data;
        } else {
          // Fallback medicine types if API fails
          this.medicineTypes = [
            'FONGICIDE', 'INSECTICIDE', 'BACTERICIDE', 
            'FERTILIZER', 'HERBICIDE', 'BIOSTIMULANT', 'NATURAL_REMEDY'
          ];
        }
      },
      error: (error: any) => {
        console.error('Error fetching medicine types:', error);
        // Set fallback values
        this.medicineTypes = [
          'FONGICIDE', 'INSECTICIDE', 'BACTERICIDE', 
          'FERTILIZER', 'HERBICIDE', 'BIOSTIMULANT', 'NATURAL_REMEDY'
        ];
      }
    });
  }

  fetchMedicineDetails(): void {
    if (!this.medicineId) {
      this.setError('Medicine ID is required');
      return;
    }

    this.apiService.getMedicineById(this.medicineId).subscribe({
      next: (response: ApiResponse<Medicine>) => {
        console.log('Medicine details:', response);
        
        if (response.success && response.data) {
          this.medicineDetails = response.data;
        } else {
          this.setError(response.message || 'Medicine not found');
        }
      },
      error: (err: any) => {
        console.error('Error fetching medicine:', err);
        this.setError(err.error?.message || err.message || 'Failed to load medicine details');
      }
    });
  }

  fetchMedicineStatistics(): void {
    if (!this.medicineId) return;

    this.apiService.getMedicineWithPurchases(this.medicineId).subscribe({
      next: (response: ApiResponse<MedicineAvailability>) => {
        console.log('Medicine statistics:', response);
        
        if (response.success && response.data) {
          this.statistics = response.data;
        }
      },
      error: (err: any) => {
        console.error('Error fetching medicine statistics:', err);
        // Don't show error for statistics, it's optional
      }
    });
  }

  // Méthode pour obtenir l'URL de l'image du médicament
  getMedicinePhotoUrl(): string {
    if (!this.medicineDetails?.photoUrl) {
      return 'assets/images/default-medicine.jpg';
    }
    
    const photoUrl = this.medicineDetails.photoUrl;
    if (photoUrl.startsWith('http')) {
      return photoUrl;
    }
    return `${this.baseImageUrl}/${photoUrl}`;
  }

  // Méthode pour gérer les erreurs d'image
  handleImageError(event: Event): void {
    const imgElement = event.target as HTMLImageElement;
    imgElement.src = 'assets/images/default-medicine.jpg';
  }

  handleFileChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.file = input.files[0];
      
      // Clean up previous preview
      if (this.preview) {
        URL.revokeObjectURL(this.preview);
      }
      
      this.preview = URL.createObjectURL(this.file);
    } else {
      this.file = null;
      if (this.preview) {
        URL.revokeObjectURL(this.preview);
        this.preview = null;
      }
    }
  }

  onMedicineTypeChange(): void {
    // Triggered when medicine type changes
    console.log('Medicine type changed to:', this.medicineDetails?.medicineType);
  }

  setError(message: string, timeout: number = 5000): void {
    this.error = message;
    if (this.messageTimeout) {
      clearTimeout(this.messageTimeout);
    }
    this.messageTimeout = setTimeout(() => {
      this.error = null;
    }, timeout);
  }

  setSuccess(message: string, timeout: number = 3000): void {
    this.success = message;
    if (this.messageTimeout) {
      clearTimeout(this.messageTimeout);
    }
    this.messageTimeout = setTimeout(() => {
      this.success = null;
    }, timeout);
  }

  validateForm(): boolean {
    if (!this.medicineDetails) return false;

    // Validate name
    if (!this.medicineDetails.name || !this.medicineDetails.name.trim()) {
      this.setError('Medicine name is required.');
      return false;
    }
    
    if (this.medicineDetails.name.length < 2 || this.medicineDetails.name.length > 100) {
      this.setError('Medicine name must be between 2 and 100 characters.');
      return false;
    }
    
    // Validate medicine type
    if (!this.medicineDetails.medicineType) {
      this.setError('Medicine type is required.');
      return false;
    }
    
    // Validate reference
    if (!this.medicineDetails.reference || !this.medicineDetails.reference.trim()) {
      this.setError('Reference is required.');
      return false;
    }
    
    if (this.medicineDetails.reference.length > 50) {
      this.setError('Reference cannot exceed 50 characters.');
      return false;
    }
    
    // Validate manufacturer
    if (!this.medicineDetails.manufacturer || !this.medicineDetails.manufacturer.trim()) {
      this.setError('Manufacturer is required.');
      return false;
    }
    
    if (this.medicineDetails.manufacturer.length > 100) {
      this.setError('Manufacturer cannot exceed 100 characters.');
      return false;
    }
    
    // Validate price
    if (!this.medicineDetails.price || this.medicineDetails.price <= 0) {
      this.setError('Valid price is required (must be greater than 0).');
      return false;
    }
    
    // Validate stock quantity
    if (this.medicineDetails.stockQuantity === null || this.medicineDetails.stockQuantity < 0) {
      this.setError('Stock quantity must be a positive number or zero.');
      return false;
    }
    
    // Validate description
    if (!this.medicineDetails.description || !this.medicineDetails.description.trim()) {
      this.setError('Description is required.');
      return false;
    }
    
    if (this.medicineDetails.description.length > 1000) {
      this.setError('Description cannot exceed 1000 characters.');
      return false;
    }
    
    return true;
  }

  updateMedicine(): void {
    if (!this.medicineDetails) {
      this.setError('No medicine details available');
      return;
    }

    if (!this.validateForm()) {
      return;
    }

    if (!window.confirm('Are you sure you want to update this medicine?')) {
      return;
    }

    const formData = new FormData();
    
    // Add all fields
    formData.append('name', this.medicineDetails.name.trim());
    formData.append('medicineType', this.medicineDetails.medicineType);
    formData.append('reference', this.medicineDetails.reference.trim());
    formData.append('manufacturer', this.medicineDetails.manufacturer.trim());
    formData.append('price', this.medicineDetails.price.toString());
    formData.append('stockQuantity', this.medicineDetails.stockQuantity.toString());
    formData.append('isAvailable', this.medicineDetails.isAvailable.toString());
    if (this.medicineDetails) {
    const description = this.medicineDetails.description?.trim() || '';
    formData.append('description', description);
}

    if (this.file) {
      formData.append('photo', this.file);
    }

    this.apiService.updateMedicineWithPhoto(this.medicineDetails.id, formData).subscribe({
      next: (response: ApiResponse<Medicine>) => {
        if (response.success && response.data) {
          this.medicineDetails = response.data;
          this.setSuccess('Medicine updated successfully');
          
          // Clear file and preview after successful update
          this.file = null;
          if (this.preview) {
            URL.revokeObjectURL(this.preview);
            this.preview = null;
          }
          
          // Refresh statistics
          this.fetchMedicineStatistics();
        } else {
          this.setError(response.message || 'Failed to update medicine');
        }
      },
      error: (err: any) => {
        console.error('Error updating medicine:', err);
        let errorMessage = 'Failed to update medicine. ';
        
        if (err.error?.message) {
          errorMessage += err.error.message;
        } else if (err.message) {
          errorMessage += err.message;
        } else {
          errorMessage += 'Please check all fields and try again.';
        }
        
        this.setError(errorMessage);
      }
    });
  }

  deleteMedicine(): void {
    if (!this.medicineDetails) {
      this.setError('No medicine details available');
      return;
    }

    if (!window.confirm(`Are you sure you want to delete "${this.medicineDetails.name}"? This action cannot be undone.`)) {
      return;
    }

    this.apiService.deleteMedicine(this.medicineDetails.id).subscribe({
      next: (response: ApiResponse<void>) => {
        if (response.success) {
          this.setSuccess('Medicine deleted successfully');
          setTimeout(() => {
            this.router.navigate(['/admin/manage-medicines']);
          }, 2000);
        } else {
          this.setError(response.message || 'Failed to delete medicine');
        }
      },
      error: (err: any) => {
        console.error('Error deleting medicine:', err);
        this.setError(err.error?.message || err.message || 'Failed to delete medicine');
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/admin/manage-medicines']);
  }
}