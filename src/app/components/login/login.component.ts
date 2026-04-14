import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  email: string = '';
  password: string = '';
  error: string = '';
  private errorTimeout: any;

  constructor(
    private apiService: ApiService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  setError(message: string, timeout: number = 5000): void {
    this.error = message;
    if (this.errorTimeout) {
      clearTimeout(this.errorTimeout);
    }
    this.errorTimeout = setTimeout(() => {
      this.error = '';
    }, timeout);
  }

handleSubmit(event: Event): void {
  event.preventDefault();

  if (!this.email || !this.password) {
    this.setError('Please fill in all fields.');
    return;
  }

  this.apiService.loginUser({ email: this.email, password: this.password }).subscribe({
    next: (response: any) => {
      // La structure de réponse peut varier selon votre implémentation
      if (response.success || response.data) {
        // Si vous utilisez ApiResponse wrapper
        const data = response.data || response;
        
        localStorage.setItem('token', data.token);
        localStorage.setItem('role', data.roles?.[0] || '');
        localStorage.setItem('userId', data.userId);
        
        // Mettre à jour le statut d'authentification
        this.apiService['authStatusSubject'].next(true);
        
        const from = this.route.snapshot.queryParams['returnUrl'] || '/home';
        this.router.navigateByUrl(from);
      }
    },
    error: (error) => {
      console.error('Login error:', error);
      const errorMessage = error.error?.message || 
                          error.message || 
                          'Login failed. Please check your credentials.';
      this.setError(errorMessage);
    }
  });
}
}