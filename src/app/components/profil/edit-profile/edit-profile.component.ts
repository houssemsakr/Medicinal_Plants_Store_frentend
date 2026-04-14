import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService } from '../../../services/api.service';

@Component({
  selector: 'app-edit-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './edit-profile.component.html',
  styleUrls: ['./edit-profile.component.css']
})
export class EditProfileComponent implements OnInit {
  user: any = null;
  error: string | null = null;
  private errorTimeout: any;

  constructor(
    private apiService: ApiService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.fetchUserProfile();
  }

fetchUserProfile(): void {
  const userId = localStorage.getItem('userId');

  if (!userId) {
    this.setError('User not authenticated');
    this.router.navigate(['/login']);
    return;
  }

  this.apiService.getUserById(userId).subscribe({
    next: (response) => {
      this.user = response.data;
    },
    error: (err: any) => {
      this.setError(err.error?.message || err.message);
    }
  });
}

  setError(message: string, timeout: number = 5000): void {
    this.error = message;
    if (this.errorTimeout) {
      clearTimeout(this.errorTimeout);
    }
    this.errorTimeout = setTimeout(() => {
      this.error = null;
    }, timeout);
  }

handleDeleteProfile(): void {
  if (!window.confirm('Are you sure you want to delete your account?')) {
    return;
  }

  this.apiService.deleteUser(this.user.id).subscribe({
    next: () => {
      this.apiService.logout();
      this.router.navigate(['/register']);
    },
    error: (err: any) => {
      this.setError(err.error?.message || err.message);
    }
  });
}
}