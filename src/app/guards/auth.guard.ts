import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from '../services/api.service';

export const authGuard = () => {
  const apiService = inject(ApiService);
  const router = inject(Router);

  // Vérifier si l'utilisateur est authentifié
  if (apiService.isAuthenticated()) {
    return true;
  }

  // Rediriger vers la page de login avec l'URL de retour
  return router.parseUrl('/login');
};