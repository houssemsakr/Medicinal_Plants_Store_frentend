import { Component, Input, Output, EventEmitter } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Achat, AchatStatus } from '../../../models/achat.model';
import { ApiService } from '../../../services/api.service';
import { ApiResponse } from '../../../models/ApiResponse.model';

@Component({
  selector: 'app-order-result',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './order-result.component.html',
  styleUrls: ['./order-result.component.css']
})
export class OrderResultComponent {
  @Input() orderSearchResults: Achat[] = [];
  @Output() orderCancelled = new EventEmitter<string>();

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

  canCancel(order: Achat): boolean {
    return order.status !== AchatStatus.DELIVERED && 
           order.status !== AchatStatus.CANCELLED && 
           order.status !== AchatStatus.REFUNDED;
  }

  onCancelOrder(orderId: string): void {
    if (confirm('Are you sure you want to cancel this order? This action may restore medicine stock.')) {
      this.apiService.cancelPurchase(orderId).subscribe({
        next: (response: ApiResponse<Achat>) => {
          if (response.success) {
            alert('Order cancelled successfully');
            this.orderCancelled.emit(orderId);
          } else {
            alert(response.message || 'Failed to cancel order');
          }
        },
        error: (error) => {
          console.error('Error cancelling order:', error);
          alert(error.error?.message || error.message || 'Failed to cancel order');
        }
      });
    }
  }

  onViewOrder(orderId: string): void {
    if (this.isAdmin) {
      this.router.navigate([`/admin/edit-order/${orderId}`]);
    } else {
      this.router.navigate([`/profile/order/${orderId}`]);
    }
  }
}