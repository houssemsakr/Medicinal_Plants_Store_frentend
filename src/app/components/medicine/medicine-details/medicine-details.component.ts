import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../../../services/api.service';
import { Medicine, MedicineType } from '../../../models/medicine.model';
import { Achat, AchatStatus, PaymentMethod } from '../../../models/achat.model';
import { MedicineAvailability } from '../../../models/medicine-availability.model';
import { ApiResponse } from '../../../models/ApiResponse.model';
import { MedicineTypeLabelPipe } from '../../../pipes/pipes/medicine-type-label.pipe';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';

@Component({
  selector: 'app-medicine-details',
  standalone: true,
  imports: [CommonModule, FormsModule, MedicineTypeLabelPipe],
  templateUrl: './medicine-details.component.html',
  styleUrls: ['./medicine-details.component.css']
})
export class MedicineDetailsComponent implements OnInit, OnDestroy {
  // Core properties
  medicineId: string = '';
  medicineDetails: Medicine | null = null;
  isLoading: boolean = true;
  error: string | null = null;
  
  // Purchase properties
  quantity: number = 1;
  shippingAddress: string = '';
  paymentMethod: PaymentMethod = PaymentMethod.CREDIT_CARD;
  notes: string = '';
  totalPrice: number = 0;
  showPurchaseForm: boolean = false;
  
  // User properties
  userId: string = '';
  userRole: string = '';
  isAuthenticated: boolean = false;
  
  // Message properties
  showMessage: boolean = false;
  orderId: string = '';
  errorMessage: string = '';
  successMessage: string = '';
  private errorTimeout: any;
  private successTimeout: any;
  
  // Purchase history
  purchaseHistory: Achat[] = [];
  statistics: MedicineAvailability | null = null;
  
  // Submission state
  isSubmitting: boolean = false;
  
  // Base URL pour les images
  private readonly baseImageUrl = 'http://localhost:8082/images';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private apiService: ApiService
  ) {}

  ngOnInit(): void {
    // Get medicine ID from route
    this.medicineId = this.route.snapshot.paramMap.get('id') || '';
    console.log('Medicine ID from route:', this.medicineId);
    
    // Check authentication using ApiService
    this.checkAuthentication();
    
    // Fetch all data
    this.loadAllData();
  }

  ngOnDestroy(): void {
    this.clearTimeouts();
  }

  // ==================== INITIALIZATION METHODS ====================

  private checkAuthentication(): void {
    this.isAuthenticated = this.apiService.isAuthenticated();
    if (this.isAuthenticated) {
      this.userRole = this.apiService.isAdmin() ? 'ADMIN' : 
                      this.apiService.isReceptionist() ? 'RECEPTIONIST' : 'CUSTOMER';
      this.loadUserProfile();
    }
  }

  private loadUserProfile(): void {
    const userId = localStorage.getItem('userId');
    if (userId) {
      this.userId = userId;
      console.log('User ID from localStorage:', this.userId);
    } else {
      console.warn('No userId found in localStorage');
    }
  }

  private loadAllData(): void {
    this.isLoading = true;
    
    // Load medicine details and purchase history in parallel
    forkJoin({
      medicine: this.apiService.getMedicineById(this.medicineId),
      purchases: this.apiService.getPurchasesByMedicineId(this.medicineId).pipe(
        catchError(error => {
          console.error('Error loading purchases:', error);
          // Return empty array as fallback
          return of({
            success: false,
            message: 'Failed to load purchases',
            data: [] as Achat[],
            timestamp: new Date().toISOString()
          } as unknown as ApiResponse<Achat[]>);
        })
      ),
      statistics: this.apiService.getMedicineWithPurchases(this.medicineId).pipe(
        catchError(error => {
          console.error('Error loading statistics:', error);
          // Return null as fallback
          return of({
            success: false,
            message: 'Failed to load statistics',
            data: null as unknown as MedicineAvailability,
            timestamp: new Date().toISOString()
          } as unknown as ApiResponse<MedicineAvailability>);
        })
      )
    }).subscribe({
      next: (results) => {
        console.log('Medicine details response:', results.medicine);
        
        // Process medicine details
        const medicineResponse = results.medicine;
        if (medicineResponse.success && medicineResponse.data) {
          this.medicineDetails = medicineResponse.data;
        } else {
          this.error = medicineResponse.message || 'Medicine not found';
        }
        
        // Process purchase history
        const purchasesResponse = results.purchases;
        if (purchasesResponse.success && purchasesResponse.data) {
          this.purchaseHistory = purchasesResponse.data;
        } else {
          this.purchaseHistory = [];
        }
        
        // Process statistics
        const statisticsResponse = results.statistics;
        if (statisticsResponse.success && statisticsResponse.data) {
          this.statistics = statisticsResponse.data;
        } else {
          this.statistics = null;
        }
        
        this.isLoading = false;
      },
      error: (error: any) => {
        console.error('Error loading data:', error);
        this.error = error.error?.message || error.message || 'Failed to load medicine details';
        this.isLoading = false;
      }
    });
  }

  // ==================== IMAGE METHODS ====================

  getMedicinePhotoUrl(): string {
    if (!this.medicineDetails) return 'assets/images/default-medicine.jpg';
    
    if (this.medicineDetails.photoUrl) {
      if (this.medicineDetails.photoUrl.startsWith('http')) {
        return this.medicineDetails.photoUrl;
      }
      return `${this.baseImageUrl}/${this.medicineDetails.photoUrl}`;
    }
    return 'assets/images/default-medicine.jpg';
  }

  handleImageError(event: Event): void {
    const imgElement = event.target as HTMLImageElement;
    imgElement.src = 'assets/images/default-medicine.jpg';
  }

  // ==================== PURCHASE METHODS ====================

  calculateTotalPrice(): void {
    if (this.medicineDetails && this.quantity) {
      this.totalPrice = this.medicineDetails.price * this.quantity;
    }
  }

  confirmPurchase(): void {
    // Reset messages
    this.clearMessages();
    
    // Validate inputs
    if (!this.validatePurchaseInputs()) {
      return;
    }

    // Check if user is authenticated
    if (!this.apiService.isAuthenticated()) {
      this.setErrorMessage('Please login to place an order');
      this.router.navigate(['/login'], { 
        queryParams: { returnUrl: this.router.url } 
      });
      return;
    }

    // Check stock again
    if (this.quantity > (this.medicineDetails?.stockQuantity || 0)) {
      this.setErrorMessage(`Only ${this.medicineDetails?.stockQuantity} units available in stock.`);
      return;
    }

    this.isSubmitting = true;

    // Create order data
    const orderData = {
      userId: this.userId,
      medicineId: this.medicineId,
      quantity: this.quantity,
      unitPrice: this.medicineDetails!.price,
      deliveryAddress: this.shippingAddress,
      paymentMethod: this.paymentMethod,
      notes: this.notes
    };

    console.log('Creating order:', orderData);

    // Call service to create order
    this.apiService.createAchat(orderData).subscribe({
      next: (response: ApiResponse<Achat>) => {
        this.isSubmitting = false;
        console.log('Order response:', response);
        
        if (response.success && response.data) {
          this.orderId = response.data.id;
          this.showMessage = true;
          this.setSuccessMessage(`Order placed successfully! Order ID: ${this.orderId}`);
          
          // Refresh medicine details to update stock
          this.refreshMedicineDetails();
          
          // Reset form
          this.resetPurchaseForm();
          
          // Hide message after 5 seconds and redirect
          setTimeout(() => {
            this.showMessage = false;
            this.router.navigate(['/profile/orders']);
          }, 5000);
        } else {
          this.setErrorMessage(response.message || 'Order failed');
        }
      },
      error: (error: any) => {
        this.isSubmitting = false;
        console.error('Order error:', error);
        
        let errorMsg = 'Order failed. Please try again.';
        if (error.error) {
          errorMsg = error.error.message || error.error.error || error.message;
        } else if (error.message) {
          errorMsg = error.message;
        }
        
        this.setErrorMessage(errorMsg);
      }
    });
  }

  private validatePurchaseInputs(): boolean {
    if (!this.quantity || this.quantity < 1) {
      this.setErrorMessage('Please enter a valid quantity (minimum 1).');
      return false;
    }

    if (this.quantity > (this.medicineDetails?.stockQuantity || 0)) {
      this.setErrorMessage(`Quantity cannot exceed available stock (${this.medicineDetails?.stockQuantity} units).`);
      return false;
    }

    if (!this.shippingAddress || !this.shippingAddress.trim()) {
      this.setErrorMessage('Please enter a shipping address.');
      return false;
    }

    if (this.shippingAddress.length > 500) {
      this.setErrorMessage('Shipping address cannot exceed 500 characters.');
      return false;
    }

    if (!this.paymentMethod) {
      this.setErrorMessage('Please select a payment method.');
      return false;
    }

    return true;
  }

  private refreshMedicineDetails(): void {
    this.apiService.getMedicineById(this.medicineId).subscribe({
      next: (response: ApiResponse<Medicine>) => {
        if (response.success && response.data) {
          this.medicineDetails = response.data;
          this.calculateTotalPrice();
        }
      },
      error: (error) => {
        console.error('Error refreshing medicine details:', error);
      }
    });
  }

  private resetPurchaseForm(): void {
    this.quantity = 1;
    this.shippingAddress = '';
    this.paymentMethod = PaymentMethod.CREDIT_CARD;
    this.notes = '';
    this.totalPrice = 0;
    this.showPurchaseForm = false;
  }

  // ==================== UI METHODS ====================

  onEditMedicine(): void {
    this.router.navigate([`/admin/edit-medicine/${this.medicineId}`]);
  }

  goBack(): void {
    this.router.navigate(['/medicines']);
  }

  // ==================== MESSAGE METHODS ====================

  private clearMessages(): void {
    this.errorMessage = '';
    this.successMessage = '';
    this.showMessage = false;
    this.clearTimeouts();
  }

  private clearTimeouts(): void {
    if (this.errorTimeout) {
      clearTimeout(this.errorTimeout);
      this.errorTimeout = null;
    }
    if (this.successTimeout) {
      clearTimeout(this.successTimeout);
      this.successTimeout = null;
    }
  }

  setErrorMessage(message: string, timeout: number = 5000): void {
    this.errorMessage = message;
    this.showMessage = false;
    
    if (this.errorTimeout) {
      clearTimeout(this.errorTimeout);
    }
    
    this.errorTimeout = setTimeout(() => {
      this.errorMessage = '';
      this.errorTimeout = null;
    }, timeout);
  }

  setSuccessMessage(message: string, timeout: number = 5000): void {
    this.successMessage = message;
    
    if (this.successTimeout) {
      clearTimeout(this.successTimeout);
    }
    
    this.successTimeout = setTimeout(() => {
      this.successMessage = '';
      this.successTimeout = null;
    }, timeout);
  }

  // ==================== COMPUTED PROPERTIES ====================

  get isAdmin(): boolean {
    return this.apiService.isAdmin();
  }

  get canPurchase(): boolean {
    return this.isAuthenticated && 
           this.userId !== '' && 
           !this.isSubmitting && 
           this.quantity > 0 && 
           this.quantity <= (this.medicineDetails?.stockQuantity || 0) &&
           this.shippingAddress.trim() !== '' &&
           this.paymentMethod !== null;
  }
}