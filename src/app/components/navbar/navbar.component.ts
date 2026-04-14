import { Component, OnInit } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../services/api.service';

@Component({
    selector: 'app-navbar',
  standalone: true,  
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css']
})
export class NavbarComponent implements OnInit {
  isAuthenticated = false;
  isAdmin = false;
  isUser = false;

  constructor(private apiService: ApiService, private router: Router) {}

  ngOnInit(): void {
  this.apiService.authStatus$.subscribe((status: boolean) => {
    this.isAuthenticated = status;
    this.isAdmin = this.apiService.isAdmin();
    this.isUser = this.apiService.isUser();
  });
}

  onLogout(): void {
    const isLogout = window.confirm('Are you sure you want to logout this user?');
    if (isLogout) {
      this.apiService.logout();
      this.router.navigate(['/home']);
    }
  }
}