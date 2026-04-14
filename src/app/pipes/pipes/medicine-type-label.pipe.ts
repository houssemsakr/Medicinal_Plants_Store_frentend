import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'medicineTypeLabel',
  standalone: true
})
export class MedicineTypeLabelPipe implements PipeTransform {
  transform(value: string): string {
    const labels: { [key: string]: string } = {
      'FONGICIDE': 'Fungicide (Anti-fungal)',
      'INSECTICIDE': 'Insecticide',
      'BACTERICIDE': 'Bactericide',
      'FERTILIZER': 'Fertilizer / Nutrients',
      'HERBICIDE': 'Herbicide (Weed Killer)',
      'BIOSTIMULANT': 'Biostimulant',
      'NATURAL_REMEDY': 'Natural Remedy'
    };
    
    return labels[value] || value;
  }
}