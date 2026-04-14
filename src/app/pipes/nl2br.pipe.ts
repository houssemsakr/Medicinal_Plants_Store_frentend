// src/app/pipes/nl2br.pipe.ts
import { Pipe, PipeTransform } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Pipe({
  name: 'nl2br',
  standalone: true
})
export class Nl2brPipe implements PipeTransform {
  
  constructor(private sanitizer: DomSanitizer) {}
  
  transform(value: string, sanitize: boolean = true): SafeHtml | string {
    if (!value) return '';
    
    // Remplacer les retours à la ligne par <br>
    const withBreaks = value.replace(/\n/g, '<br>');
    
    // Sanitizer pour éviter les attaques XSS
    if (sanitize) {
      return this.sanitizer.sanitize(1, withBreaks) || '';
    }
    
    return withBreaks;
  }
}