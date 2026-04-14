import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent {
formData = {
  username: '',
  firstName: '',
  lastName: '',
  email: '',
  password: '',
  phoneNumber: ''
};

  errorMessage: string = '';
  successMessage: string = '';
  private messageTimeout: any;

  constructor(
    private apiService: ApiService,
    private router: Router
  ) {}

  setErrorMessage(message: string, timeout: number = 5000): void {
    this.errorMessage = message;
    if (this.messageTimeout) {
      clearTimeout(this.messageTimeout);
    }
    this.messageTimeout = setTimeout(() => {
      this.errorMessage = '';
    }, timeout);
  }

  setSuccessMessage(message: string, timeout: number = 3000): void {
    this.successMessage = message;
    if (this.messageTimeout) {
      clearTimeout(this.messageTimeout);
    }
    this.messageTimeout = setTimeout(() => {
      this.successMessage = '';
    }, timeout);
  }



handleSubmit(event: Event): void {
  event.preventDefault();

  if (!this.validateForm()) {
    this.setErrorMessage('Please fill all the fields.');
    return;
  }

  this.apiService.registerUser(this.formData).subscribe({
    next: (response) => {
      if (response.success) {
        this.formData = { username: '', firstName: '', lastName: '', email: '', password: '', phoneNumber: '' };
        this.setSuccessMessage('User registered successfully');
        setTimeout(() => this.router.navigate(['/login']), 3000);
      }
    },
    error: (err: any) => {
      this.setErrorMessage(err.error?.message || err.message);
    }
  });
}

validateForm(): boolean {
  const { username, firstName, lastName, email, password, phoneNumber } = this.formData;
  return !!(username && firstName && lastName && email && password && phoneNumber);
}
}