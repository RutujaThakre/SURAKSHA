import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CrimeHotspotMap } from './crime-hotspot-map';

describe('CrimeHotspotMap', () => {
  let component: CrimeHotspotMap;
  let fixture: ComponentFixture<CrimeHotspotMap>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CrimeHotspotMap],
    }).compileComponents();

    fixture = TestBed.createComponent(CrimeHotspotMap);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
