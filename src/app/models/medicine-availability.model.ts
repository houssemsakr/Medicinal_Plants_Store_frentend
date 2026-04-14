import { Medicine } from './medicine.model';
import { Achat } from './achat.model';

export interface MedicineAvailability {
  medicine: Medicine;
  purchases: Achat[];
  totalPurchasesCount: number;
  totalQuantitySold: number;
  totalRevenue: number;
  message: string;
}