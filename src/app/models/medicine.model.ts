export interface Medicine {
  id: string;
  name: string;
  medicineType: MedicineType;
  description?: string;
  price: number;
  reference: string;
  stockQuantity: number;
  isAvailable: boolean;
  manufacturer: string;
  photoUrl?: string;
}


export enum MedicineType {
  FONGICIDE = "FONGICIDE",           // Contre les champignons
  INSECTICIDE = "INSECTICIDE",       // Contre les insectes
  BACTERICIDE = "BACTERICIDE",       // Contre les bactéries
  FERTILIZER = "FERTILIZER",         // Engrais / Nutriments
  HERBICIDE = "HERBICIDE",           // Désherbant
  BIOSTIMULANT = "BIOSTIMULANT",     // Biostimulant
  NATURAL_REMEDY = "NATURAL_REMEDY"  // Remède naturel
}