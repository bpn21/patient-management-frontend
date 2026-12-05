import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NgBtn } from './ng-btn';

describe('NgBtn', () => {
  let component: NgBtn;
  let fixture: ComponentFixture<NgBtn>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NgBtn],
    }).compileComponents();

    fixture = TestBed.createComponent(NgBtn);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
