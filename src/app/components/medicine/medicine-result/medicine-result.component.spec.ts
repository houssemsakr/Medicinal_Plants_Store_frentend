import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MedicineResultComponent } from './medicine-result.component';

describe('MedicineResultComponent', () => {
  let component: MedicineResultComponent;
  let fixture: ComponentFixture<MedicineResultComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MedicineResultComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(MedicineResultComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
