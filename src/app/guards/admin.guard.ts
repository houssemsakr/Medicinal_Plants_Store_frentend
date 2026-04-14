import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from '../services/api.service';

export const adminGuard = () => {
  const apiService = inject(ApiService);
  const router = inject(Router);

  // Vérifier si l'utilisateur est authentifié ET est admin
  if (apiService.isAuthenticated() && apiService.isAdmin()) {
    return true;
  }

  // Rediriger vers la page d'accueil si ce n'est pas un admin
  return router.parseUrl('/home');
};