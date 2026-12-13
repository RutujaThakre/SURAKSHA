import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Criminals } from './criminals';

describe('Criminals', () => {
  let component: Criminals;
  let fixture: ComponentFixture<Criminals>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Criminals],
    }).compileComponents();

    fixture = TestBed.createComponent(Criminals);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
