import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../services/api.service';
import { Room } from '../../../models/medicine.model';

@Component({
  selector: 'app-room-search',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './room-search.component.html',
  styleUrls: ['./room-search.component.css']
})
export class RoomSearchComponent implements OnInit {
  @Output() searchResult = new EventEmitter<Room[]>();
  
  startDate: string | null = null;
  endDate: string | null = null;
  roomType: string = '';
  roomTypes: string[] = [];
  error: string = '';
  private errorTimeout: any;

  constructor(private apiService: ApiService) {}

  ngOnInit(): void {
    this.fetchRoomTypes();
  }

  fetchRoomTypes(): void {
    this.apiService.getRoomTypes().subscribe({
      next: (types) => {
        this.roomTypes = types;
      },
      error: (error) => {
        console.error('Error fetching room types:', error.message);
      }
    });
  }

  showError(message: string, timeout: number = 5000): void {
    this.error = message;
    if (this.errorTimeout) {
      clearTimeout(this.errorTimeout);
    }
    this.errorTimeout = setTimeout(() => {
      this.error = '';
    }, timeout);
  }

  handleInternalSearch(): void {
    if (!this.startDate || !this.endDate || !this.roomType) {
      this.showError('Please select all fields');
      return;
    }

    // Formater les dates pour l'API
    const formattedStartDate = this.startDate ? new Date(this.startDate).toISOString().split('T')[0] : null;
    const formattedEndDate = this.endDate ? new Date(this.endDate).toISOString().split('T')[0] : null;

    this.apiService.getAvailableRoomsByDateAndType(
      formattedStartDate!, 
      formattedEndDate!, 
      this.roomType
    ).subscribe({
      next: (response: any) => {
        if (response.statusCode === 200) {
          if (response.roomList.length === 0) {
            this.showError('Room not currently available for this date range on the selected room type.');
            return;
          }
          this.searchResult.emit(response.roomList);
          this.error = '';
        }
      },
      error: (error) => {
        this.showError('Unknown error occurred: ' + error.error?.message);
      }
    });
  }
}