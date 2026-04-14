import { Medicine } from "./medicine.model";
import { User } from "./user.model";

export interface Achat {
  id: string;
  userId: string;
  medicineId: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  purchaseStatus: AchatStatus;  
  paymentStatus: PaymentStatus;
  paymentMethod?: PaymentMethod;
  shippingAddress?: string;
  trackingNumber?: string;
  orderDate: string;
  deliveryDate?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  medicineDetails?: Medicine;
  userDetails?: User;
}

// Statut de la commande
export enum AchatStatus {
  PENDING = "PENDING",           // En attente de paiement
  CONFIRMED = "CONFIRMED",       // Confirmée (paiement reçu)
  PROCESSING = "PROCESSING",     // En traitement
  SHIPPED = "SHIPPED",           // Expédiée
  DELIVERED = "DELIVERED",       // Livrée
  CANCELLED = "CANCELLED",       // Annulée
  REFUNDED = "REFUNDED"          // Remboursée
}

// Statut du paiement
export enum PaymentStatus {
  PENDING = "PENDING",    // En attente
  PAID = "PAID",          // Payé
  FAILED = "FAILED",      // Échoué
  REFUNDED = "REFUNDED"   // Remboursé
}

// Méthode de paiement
export enum PaymentMethod {
  CREDIT_CARD = "CREDIT_CARD",
  PAYPAL = "PAYPAL",
  BANK_TRANSFER = "BANK_TRANSFER",
  CASH_ON_DELIVERY = "CASH_ON_DELIVERY"
}