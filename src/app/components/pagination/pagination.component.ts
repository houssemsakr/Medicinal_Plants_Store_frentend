import { CommonModule } from '@angular/common';
import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
    selector: 'app-pagination',
  standalone: true,  
  imports: [CommonModule],
  templateUrl: './pagination.component.html',
  styleUrls: ['./pagination.component.css']
})
export class PaginationComponent {
  @Input() roomsPerPage = 10;
  @Input() totalRooms = 0;
  @Input() currentPage = 1;
  @Output() pageChange = new EventEmitter<number>();

  get pageNumbers(): number[] {
    const totalPages = Math.ceil(this.totalRooms / this.roomsPerPage);
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  onPaginate(page: number): void {
    this.pageChange.emit(page);
  }
}