import { HttpInterceptorFn } from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  // Récupérer le token du localStorage
  const token = localStorage.getItem('token');
  
  // Si le token existe, cloner la requête et ajouter l'en-tête Authorization
  if (token) {
    const clonedReq = req.clone({
      headers: req.headers.set('Authorization', `Bearer ${token}`)
    });
    return next(clonedReq);
  }
  
  // Si pas de token, passer la requête originale
  return next(req);
};