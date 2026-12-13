import { TestBed } from '@angular/core/testing';
import { GlobalFilter } from './global-filter';

describe('GlobalFilter', () => {
  let service: GlobalFilter;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(GlobalFilter);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
