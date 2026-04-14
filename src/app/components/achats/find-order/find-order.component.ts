import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Achat, AchatStatus } from '../../../models/achat.model';
import { ApiResponse } from '../../../models/ApiResponse.model';
import { ApiService } from '../../../services/api.service';
import { MedicineTypeLabelPipe } from '../../../pipes/pipes/medicine-type-label.pipe';

@Component({
  selector: 'app-find-order',
  standalone: true,
  imports: [CommonModule, FormsModule, MedicineTypeLabelPipe],
  templateUrl: './find-order.component.html',
  styleUrls: ['./find-order.component.css']
})
export class FindOrderComponent {
  orderId: string = '';
  orderDetails: Achat | null = null;
  error: string | null = null;
  isLoading: boolean = false;
  private errorTimeout: any;

  // Base URL pour les images
  private readonly baseImageUrl = 'http://localhost:8082/images';

  constructor(
    private apiService: ApiService,
    private router: Router
  ) {}

  setError(message: string, timeout: number = 5000): void {
    this.error = message;
    if (this.errorTimeout) {
      clearTimeout(this.errorTimeout);
    }
    this.errorTimeout = setTimeout(() => {
      this.error = null;
    }, timeout);
  }

  handleSearch(): void {
    if (!this.orderId.trim()) {
      this.setError('Please enter an order ID');
      return;
    }

    this.isLoading = true;
    this.orderDetails = null;
    this.error = null;

    this.apiService.getAchatById(this.orderId).subscribe({
      next: (response: ApiResponse<Achat>) => {
        this.isLoading = false;
        console.log('Order response:', response);
        
        if (response.success && response.data) {
          this.orderDetails = response.data;
        } else {
          this.setError(response.message || 'Order not found');
        }
      },
      error: (error) => {
        this.isLoading = false;
        console.error('Error fetching order:', error);
        
        let errorMessage = 'An error occurred while fetching order';
        if (error.error) {
          errorMessage = error.error.message || error.message || errorMessage;
        } else if (error.message) {
          errorMessage = error.message;
        }
        
        this.setError(errorMessage);
      }
    });
  }

  getMedicinePhotoUrl(): string {
    if (!this.orderDetails?.medicineDetails) {
      return 'assets/images/default-medicine.jpg';
    }
    
    const medicine = this.orderDetails.medicineDetails;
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

  canCancelOrder(): boolean {
    if (!this.orderDetails) return false;
    
    const status = this.orderDetails.purchaseStatus;
    return status !== AchatStatus.DELIVERED && 
           status !== AchatStatus.CANCELLED && 
           status !== AchatStatus.REFUNDED;
  }

  cancelOrder(): void {
    if (!this.orderDetails) return;

    if (confirm(`Are you sure you want to cancel order ${this.orderDetails.id}? This action may restore medicine stock.`)) {
      this.isLoading = true;
      
      this.apiService.cancelPurchase(this.orderDetails.id).subscribe({
        next: (response: ApiResponse<Achat>) => {
          this.isLoading = false;
          
          if (response.success && response.data) {
            this.orderDetails = response.data;
            alert('Order cancelled successfully');
          } else {
            this.setError(response.message || 'Failed to cancel order');
          }
        },
        error: (error) => {
          this.isLoading = false;
          console.error('Error cancelling order:', error);
          this.setError(error.error?.message || error.message || 'Failed to cancel order');
        }
      });
    }
  }
}