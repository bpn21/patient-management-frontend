import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NgbToast } from './ngb-toast';

describe('NgbToast', () => {
  let component: NgbToast;
  let fixture: ComponentFixture<NgbToast>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NgbToast],
    }).compileComponents();

    fixture = TestBed.createComponent(NgbToast);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
