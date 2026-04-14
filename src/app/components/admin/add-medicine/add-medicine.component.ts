import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService } from '../../../services/api.service';
import { Medicine } from '../../../models/medicine.model';
import { ApiResponse } from '../../../models/ApiResponse.model';
import { MedicineTypeLabelPipe } from '../../../pipes/pipes/medicine-type-label.pipe';

@Component({
  selector: 'app-add-medicine',
  standalone: true,
  imports: [CommonModule, FormsModule, MedicineTypeLabelPipe],
  templateUrl: './add-medicine.component.html',
  styleUrls: ['./add-medicine.component.css']
})
export class AddMedicineComponent implements OnInit, OnDestroy {
  medicineDetails = {
    name: '',
    medicineType: '',
    reference: '',
    manufacturer: '',
    price: null as number | null,
    stockQuantity: 0,
    isAvailable: true,
    description: ''
  };
  
  file: File | null = null;
  preview: string | null = null;
  error: string = '';
  success: string = '';
  medicineTypes: string[] = [];
  newMedicineType: boolean = false;
  private messageTimeout: any;

  constructor(
    private apiService: ApiService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.fetchMedicineTypes();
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

  setError(message: string, timeout: number = 5000): void {
    this.error = message;
    if (this.messageTimeout) {
      clearTimeout(this.messageTimeout);
    }
    this.messageTimeout = setTimeout(() => {
      this.error = '';
    }, timeout);
  }

  setSuccess(message: string, timeout: number = 3000): void {
    this.success = message;
    if (this.messageTimeout) {
      clearTimeout(this.messageTimeout);
    }
    this.messageTimeout = setTimeout(() => {
      this.success = '';
    }, timeout);
  }

  handleMedicineTypeChange(event: Event): void {
    const select = event.target as HTMLSelectElement;
    if (select.value === 'new') {
      this.newMedicineType = true;
      this.medicineDetails.medicineType = '';
    } else {
      this.newMedicineType = false;
      this.medicineDetails.medicineType = select.value;
    }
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

  validateForm(): boolean {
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
    if (!this.medicineDetails.medicineType || !this.medicineDetails.medicineType.trim()) {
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
    if (this.medicineDetails.price === null || this.medicineDetails.price <= 0) {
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

  addMedicine(): void {
    // Validation
    if (!this.validateForm()) {
      return;
    }

    if (!window.confirm('Do you want to add this medicine?')) {
      return;
    }

    const formData = new FormData();
    
    // Add all required fields
    formData.append('name', this.medicineDetails.name.trim());
    formData.append('medicineType', this.medicineDetails.medicineType.trim().toUpperCase());
    formData.append('reference', this.medicineDetails.reference.trim());
    formData.append('manufacturer', this.medicineDetails.manufacturer.trim());
    formData.append('price', this.medicineDetails.price!.toString());
    formData.append('stockQuantity', this.medicineDetails.stockQuantity.toString());
    formData.append('isAvailable', this.medicineDetails.isAvailable.toString());
    formData.append('description', this.medicineDetails.description.trim());

    if (this.file) {
      formData.append('photo', this.file);
    }

    this.apiService.createMedicine(formData).subscribe({
      next: (result: ApiResponse<Medicine>) => {
        if (result.success || result.data) {
          this.setSuccess('Medicine added successfully.');
          setTimeout(() => {
            this.router.navigate(['/admin/manage-medicines']);
          }, 3000);
        } else {
          this.setError(result.message || 'Failed to add medicine');
        }
      },
      error: (error: any) => {
        console.error('Error details:', error);
        let errorMessage = 'Failed to add medicine. ';
        
        if (error.error?.message) {
          errorMessage += error.error.message;
        } else if (error.message) {
          errorMessage += error.message;
        } else if (error.error) {
          errorMessage += JSON.stringify(error.error);
        } else {
          errorMessage += 'Please check all required fields and try again.';
        }
        
        this.setError(errorMessage);
      }
    });
  }
}