import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ApiService } from '../../../services/api.service';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin.component.html',
  styleUrls: ['./admin.component.css']
})
export class AdminComponent implements OnInit {
  adminName: string = '';

  constructor(
    private apiService: ApiService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.fetchAdminName();
  }

 fetchAdminName(): void {
  const userId = localStorage.getItem('userId');

  if (!userId) {
    console.error('User not authenticated');
    this.router.navigate(['/login']);
    return;
  }

  this.apiService.getUserById(userId).subscribe({
    next: (response) => {
      this.adminName = `${response.data.firstName} ${response.data.lastName}`;
    },
    error: (err: any) => {
      console.error('Error fetching admin details:', err.error?.message || err.message);
    }
  });
}

  navigateTo(path: string): void {
    this.router.navigate([path]);
  }
}