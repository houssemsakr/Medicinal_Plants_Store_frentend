import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OrderResultComponent } from './order-result.component';

describe('OrderResultComponent', () => {
  let component: OrderResultComponent;
  let fixture: ComponentFixture<OrderResultComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OrderResultComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(OrderResultComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
