import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../../../services/api.service';
import { Achat, AchatStatus, PaymentStatus, PaymentMethod } from '../../../models/achat.model';
import { ApiResponse } from '../../../models/ApiResponse.model';
import { MedicineTypeLabelPipe } from '../../../pipes/pipes/medicine-type-label.pipe';

@Component({
  selector: 'app-edit-achat',
  standalone: true,
  imports: [CommonModule, FormsModule, MedicineTypeLabelPipe],
  templateUrl: './edit-achat.component.html',
  styleUrls: ['./edit-achat.component.css']
})
export class EditAchatComponent implements OnInit, OnDestroy {
  achatId: string;
  achatDetails: Achat | null = null;
  error: string | null = null;
  success: string | null = null;
  private messageTimeout: any;

  // Admin edit fields
  selectedStatus: AchatStatus = AchatStatus.PENDING;
  selectedPaymentStatus: PaymentStatus = PaymentStatus.PENDING;
  trackingNumber: string = '';
  shippingAddress: string = '';

  // Available statuses for dropdown
  availableStatuses: AchatStatus[] = [
    AchatStatus.PENDING,
    AchatStatus.CONFIRMED,
    AchatStatus.PROCESSING,
    AchatStatus.SHIPPED,
    AchatStatus.DELIVERED,
    AchatStatus.CANCELLED,
    AchatStatus.REFUNDED
  ];

  availablePaymentStatuses: PaymentStatus[] = [
    PaymentStatus.PENDING,
    PaymentStatus.PAID,
    PaymentStatus.FAILED,
    PaymentStatus.REFUNDED
  ];

  // Base URL pour les images
  private readonly baseImageUrl = 'http://localhost:8082/images';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private apiService: ApiService
  ) {
    this.achatId = this.route.snapshot.paramMap.get('id') || '';
  }

  ngOnInit(): void {
    this.fetchAchatDetails();
  }

  ngOnDestroy(): void {
    if (this.messageTimeout) {
      clearTimeout(this.messageTimeout);
    }
  }

  fetchAchatDetails(): void {
    if (!this.achatId) {
      this.setError('Order ID is required');
      return;
    }

    this.apiService.getAchatById(this.achatId).subscribe({
      next: (response: ApiResponse<Achat>) => {
        console.log('Achat details:', response);
        
        if (response.success && response.data) {
          this.achatDetails = response.data;
          
          // Initialize admin fields with correct property names
          this.selectedStatus = this.achatDetails.purchaseStatus;
          this.selectedPaymentStatus = this.achatDetails.paymentStatus;
          this.trackingNumber = this.achatDetails.trackingNumber || '';
          this.shippingAddress = this.achatDetails.shippingAddress || '';
        } else {
          this.setError(response.message || 'Order not found');
        }
      },
      error: (err: any) => {
        console.error('Error fetching order:', err);
        this.setError(err.error?.message || err.message || 'Failed to load order details');
      }
    });
  }

  // Méthode pour obtenir l'URL de l'image du médicament
  getMedicinePhotoUrl(): string {
    if (!this.achatDetails?.medicineDetails) {
      return 'assets/images/default-medicine.jpg';
    }
    
    const medicine = this.achatDetails.medicineDetails;
    if (medicine.photoUrl) {
      if (medicine.photoUrl.startsWith('http')) {
        return medicine.photoUrl;
      }
      return `${this.baseImageUrl}/${medicine.photoUrl}`;
    }
    return 'assets/images/default-medicine.jpg';
  }

  // Méthode pour gérer les erreurs d'image
  handleImageError(event: Event): void {
    const imgElement = event.target as HTMLImageElement;
    imgElement.src = 'assets/images/default-medicine.jpg';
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

  isAdmin(): boolean {
    return this.apiService.isAdmin();
  }

  canCancel(): boolean {
    if (!this.achatDetails) return false;
    const status = this.achatDetails.purchaseStatus;
    return status !== AchatStatus.DELIVERED && 
           status !== AchatStatus.CANCELLED && 
           status !== AchatStatus.REFUNDED;
  }

  updateStatus(): void {
    if (!this.achatDetails || !this.achatDetails.id) return;

    if (!window.confirm(`Change order status to ${this.selectedStatus}?`)) {
      return;
    }

    this.apiService.updatePurchaseStatus(this.achatDetails.id, this.selectedStatus).subscribe({
      next: (response: ApiResponse<Achat>) => {
        if (response.success && response.data) {
          this.achatDetails = response.data;
          this.setSuccess(`Order status updated to ${this.selectedStatus}`);
        } else {
          this.setError(response.message || 'Failed to update status');
        }
      },
      error: (err: any) => {
        console.error('Error updating status:', err);
        this.setError(err.error?.message || err.message || 'Failed to update order status');
      }
    });
  }

  updatePaymentStatus(): void {
    if (!this.achatDetails || !this.achatDetails.id) return;

    if (!window.confirm(`Change payment status to ${this.selectedPaymentStatus}?`)) {
      return;
    }

    this.apiService.updatePaymentStatus(this.achatDetails.id, this.selectedPaymentStatus).subscribe({
      next: (response: ApiResponse<Achat>) => {
        if (response.success && response.data) {
          this.achatDetails = response.data;
          this.setSuccess(`Payment status updated to ${this.selectedPaymentStatus}`);
        } else {
          this.setError(response.message || 'Failed to update payment status');
        }
      },
      error: (err: any) => {
        console.error('Error updating payment status:', err);
        this.setError(err.error?.message || err.message || 'Failed to update payment status');
      }
    });
  }

  updateTrackingNumber(): void {
    if (!this.achatDetails || !this.achatDetails.id) return;

    if (!this.trackingNumber.trim()) {
      this.setError('Please enter a tracking number');
      return;
    }

    this.apiService.updateTrackingNumber(this.achatDetails.id, this.trackingNumber).subscribe({
      next: (response: ApiResponse<Achat>) => {
        if (response.success && response.data) {
          this.achatDetails = response.data;
          this.setSuccess('Tracking number updated successfully');
        } else {
          this.setError(response.message || 'Failed to update tracking number');
        }
      },
      error: (err: any) => {
        console.error('Error updating tracking number:', err);
        this.setError(err.error?.message || err.message || 'Failed to update tracking number');
      }
    });
  }

  updateShippingAddress(): void {
    if (!this.achatDetails || !this.achatDetails.id) return;

    if (!this.shippingAddress.trim()) {
      this.setError('Please enter a shipping address');
      return;
    }

    this.apiService.updateDeliveryAddress(this.achatDetails.id, this.shippingAddress).subscribe({
      next: (response: ApiResponse<Achat>) => {
        if (response.success && response.data) {
          this.achatDetails = response.data;
          this.setSuccess('Shipping address updated successfully');
        } else {
          this.setError(response.message || 'Failed to update shipping address');
        }
      },
      error: (err: any) => {
        console.error('Error updating shipping address:', err);
        this.setError(err.error?.message || err.message || 'Failed to update shipping address');
      }
    });
  }

  cancelOrder(): void {
    if (!this.achatDetails || !this.achatDetails.id) return;

    if (!window.confirm('Are you sure you want to cancel this order? This action may restore medicine stock.')) {
      return;
    }

    this.apiService.cancelPurchase(this.achatDetails.id).subscribe({
      next: (response: ApiResponse<Achat>) => {
        if (response.success && response.data) {
          this.achatDetails = response.data;
          this.setSuccess('Order cancelled successfully');
          setTimeout(() => {
            this.goBack();
          }, 3000);
        } else {
          this.setError(response.message || 'Failed to cancel order');
        }
      },
      error: (err: any) => {
        console.error('Error cancelling order:', err);
        this.setError(err.error?.message || err.message || 'Failed to cancel order');
      }
    });
  }

  goBack(): void {
    if (this.isAdmin()) {
      this.router.navigate(['/admin/manage-achats']);
    } else {
      this.router.navigate(['/profile/orders']);
    }
  }

  // Méthode pour formater le statut
  getStatusClass(status: AchatStatus): string {
    const classes: { [key: string]: string } = {
      'PENDING': 'status-pending',
      'CONFIRMED': 'status-confirmed',
      'PROCESSING': 'status-processing',
      'SHIPPED': 'status-shipped',
      'DELIVERED': 'status-delivered',
      'CANCELLED': 'status-cancelled',
      'REFUNDED': 'status-refunded'
    };
    return classes[status] || 'status-default';
  }

  getPaymentStatusClass(status: PaymentStatus): string {
    const classes: { [key: string]: string } = {
      'PENDING': 'status-pending',
      'PAID': 'status-confirmed',
      'FAILED': 'status-cancelled',
      'REFUNDED': 'status-refunded'
    };
    return classes[status] || 'status-default';
  }
}