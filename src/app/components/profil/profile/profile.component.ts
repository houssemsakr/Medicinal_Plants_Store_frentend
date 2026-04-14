import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { ApiService } from '../../../services/api.service';
import { User } from '../../../models/user.model';
import { Achat } from '../../../models/achat.model';
import { ApiResponse } from '../../../models/ApiResponse.model';
import { MedicineTypeLabelPipe } from '../../../pipes/pipes/medicine-type-label.pipe';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, RouterLink, MedicineTypeLabelPipe],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css']
})
export class ProfileComponent implements OnInit {
  user: any = null;
  orders: Achat[] = [];
  error: string | null = null;
  isLoading: boolean = false;

  // Base URL pour les images
  private readonly baseImageUrl = 'http://localhost:8082/images';

  constructor(
    private apiService: ApiService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.fetchUserProfile();
  }

  fetchUserProfile(): void {
    const userId = localStorage.getItem('userId');
    
    if (!userId) {
      this.error = 'User not authenticated';
      this.router.navigate(['/login']);
      return;
    }

    this.isLoading = true;

    this.apiService.getUserById(userId).subscribe({
      next: (response: ApiResponse<User>) => {
        console.log('User profile:', response);
        
        if (response.success && response.data) {
          this.user = response.data;
          
          // Charger les commandes
          this.loadUserOrders(userId);
        } else {
          this.error = response.message || 'Failed to load user profile';
          this.isLoading = false;
        }
      },
      error: (err: any) => {
        console.error('Error fetching user profile:', err);
        this.error = err.error?.message || err.message || 'Failed to load user profile';
        this.isLoading = false;
      }
    });
  }

  loadUserOrders(userId: string): void {
    this.apiService.getPurchasesByUserId(userId).subscribe({
      next: (response: ApiResponse<Achat[]>) => {
        console.log('User orders:', response);
        
        if (response.success && response.data) {
          this.orders = response.data;
        } else {
          this.orders = [];
        }
        this.isLoading = false;
      },
      error: (err: any) => {
        console.error('Error fetching user orders:', err);
        this.orders = [];
        this.isLoading = false;
      }
    });
  }

  // Méthode pour obtenir l'URL de l'image du médicament
  getMedicinePhotoUrl(order: Achat): string {
    if (!order.medicineDetails || !order.medicineDetails.photoUrl) {
      return 'assets/images/default-medicine.jpg';
    }
    
    const photoUrl = order.medicineDetails.photoUrl;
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

  // Méthode pour obtenir le nom du médicament
  getMedicineName(order: Achat): string {
    return order.medicineDetails?.name || order.medicineId || 'N/A';
  }

  // Méthode pour formater la date
  formatDate(dateString: string): string {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  // Méthode pour obtenir la classe CSS du statut
  getStatusClass(status: string): string {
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

  // Méthode pour obtenir la classe CSS du statut de paiement
  getPaymentStatusClass(status: string): string {
    const classes: { [key: string]: string } = {
      'PENDING': 'status-pending',
      'PAID': 'status-paid',
      'FAILED': 'status-failed',
      'REFUNDED': 'status-refunded'
    };
    return classes[status] || 'status-default';
  }

  // Vérifier si une commande peut être annulée
  canCancelOrder(order: Achat): boolean {
    return order.purchaseStatus !== 'DELIVERED' && 
           order.purchaseStatus !== 'CANCELLED' && 
           order.purchaseStatus !== 'REFUNDED';
  }

  // Annuler une commande
  cancelOrder(orderId: string): void {
    if (confirm('Are you sure you want to cancel this order?')) {
      this.apiService.cancelPurchase(orderId).subscribe({
        next: (response: ApiResponse<Achat>) => {
          if (response.success) {
            // Mettre à jour la liste des commandes
            const userId = localStorage.getItem('userId');
            if (userId) {
              this.loadUserOrders(userId);
            }
            alert('Order cancelled successfully');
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

  handleLogout(): void {
    this.apiService.logout();
    this.router.navigate(['/home']);
  }

  handleEditProfile(): void {
    this.router.navigate(['/edit-profile']);
  }

  viewOrderDetails(orderId: string): void {
    this.router.navigate([`/profile/order/${orderId}`]);
  }
}