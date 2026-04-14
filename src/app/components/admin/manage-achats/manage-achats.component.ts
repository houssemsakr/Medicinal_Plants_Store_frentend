import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { PaginationComponent } from '../../pagination/pagination.component';
import { ApiService } from '../../../services/api.service';
import { Achat, AchatStatus, PaymentStatus } from '../../../models/achat.model';
import { ApiResponse } from '../../../models/ApiResponse.model';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-manage-achats',
  standalone: true,
  imports: [CommonModule, FormsModule, PaginationComponent],
  templateUrl: './manage-achats.component.html',
  styleUrls: ['./manage-achats.component.css']
})
export class ManageAchatsComponent implements OnInit {
  orders: Achat[] = [];
  filteredOrders: Achat[] = [];
  searchTerm: string = '';
  currentPage: number = 1;
  ordersPerPage: number = 6;
  isLoading: boolean = false;
  error: string | null = null;

  constructor(
    private apiService: ApiService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.fetchAllOrders();
  }

  // Récupérer tous les achats via l'API en combinant les requêtes par statut
  fetchAllOrders(): void {
    this.isLoading = true;
    this.error = null;
    
    // Tous les statuts possibles
    const statuses: AchatStatus[] = [
      AchatStatus.PENDING,
      AchatStatus.CONFIRMED,
      AchatStatus.PROCESSING,
      AchatStatus.SHIPPED,
      AchatStatus.DELIVERED,
      AchatStatus.CANCELLED,
      AchatStatus.REFUNDED
    ];
    
    // Créer un tableau d'observables pour chaque statut
    const requests = statuses.map(status => 
      this.apiService.getPurchasesByStatus(status)
    );
    
    // Exécuter toutes les requêtes en parallèle
    forkJoin(requests).subscribe({
      next: (responses: ApiResponse<Achat[]>[]) => {
        this.isLoading = false;
        
        // Fusionner tous les résultats
        let allOrders: Achat[] = [];
        responses.forEach(response => {
          if (response && response.success && response.data) {
            allOrders = [...allOrders, ...response.data];
          }
        });
        
        // Trier par date de commande (du plus récent au plus ancien)
        allOrders.sort((a, b) => {
          return new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime();
        });
        
        this.orders = allOrders;
        this.filteredOrders = [...allOrders];
        
        console.log(`Total orders loaded: ${this.orders.length}`);
        
        if (this.orders.length === 0) {
          this.error = 'No orders found';
        }
      },
      error: (error) => {
        this.isLoading = false;
        console.error('Error fetching orders:', error);
        this.orders = [];
        this.filteredOrders = [];
        this.error = error.error?.message || error.message || 'Failed to load orders';
      }
    });
  }

  filterOrders(term: string): void {
    if (!this.orders || this.orders.length === 0) {
      this.filteredOrders = [];
      return;
    }
    
    if (term === '') {
      this.filteredOrders = [...this.orders];
    } else {
      const searchLower = term.toLowerCase();
      this.filteredOrders = this.orders.filter(order =>
        (order.id && order.id.toLowerCase().includes(searchLower)) ||
        (order.medicineDetails?.name && order.medicineDetails.name.toLowerCase().includes(searchLower)) ||
        (order.userDetails?.firstName && order.userDetails.firstName.toLowerCase().includes(searchLower)) ||
        (order.userDetails?.lastName && order.userDetails.lastName.toLowerCase().includes(searchLower)) ||
        (order.purchaseStatus && order.purchaseStatus.toLowerCase().includes(searchLower)) ||
        (order.paymentStatus && order.paymentStatus.toLowerCase().includes(searchLower))
      );
    }
    this.currentPage = 1;
  }

  onSearchChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.searchTerm = input.value;
    this.filterOrders(this.searchTerm);
  }

  get indexOfLastOrder(): number {
    return this.currentPage * this.ordersPerPage;
  }

  get indexOfFirstOrder(): number {
    return this.indexOfLastOrder - this.ordersPerPage;
  }

  get currentOrders(): Achat[] {
    if (!this.filteredOrders || !Array.isArray(this.filteredOrders)) {
      return [];
    }
    return this.filteredOrders.slice(this.indexOfFirstOrder, this.indexOfLastOrder);
  }

  get totalPages(): number {
    return Math.ceil(this.filteredOrders.length / this.ordersPerPage);
  }

  paginate(pageNumber: number): void {
    if (pageNumber >= 1 && pageNumber <= this.totalPages) {
      this.currentPage = pageNumber;
    }
  }

  navigateToEditOrder(orderId: string): void {
    this.router.navigate([`/admin/edit-achats/${orderId}`]);
  }

  // Méthode pour rafraîchir la liste
  refreshOrders(): void {
    this.fetchAllOrders();
  }

  // Méthode pour obtenir la classe CSS du statut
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

  // Méthode pour obtenir la classe CSS du statut de paiement
  getPaymentStatusClass(status: PaymentStatus | string): string {
    const classes: { [key: string]: string } = {
      'PENDING': 'status-pending',
      'PAID': 'status-paid',
      'FAILED': 'status-failed',
      'REFUNDED': 'status-refunded'
    };
    return classes[status] || 'status-default';
  }

  // Méthode pour formater le prix
  formatPrice(price: number): string {
    return new Intl.NumberFormat('fr-FR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(price);
  }
}