import { provideHttpClient, withInterceptors, HttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AuthService } from '../services/auth.service';
import { authInterceptor } from './auth.interceptor';

describe('authInterceptor', () => {
  let http: HttpClient;
  let controller: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    controller = TestBed.inject(HttpTestingController);
    TestBed.inject(AuthService).session.set({
      username: 'analyst',
      displayName: 'Demo Analyst',
      accessToken: 'header.payload.',
    });
  });

  afterEach(() => controller.verify());

  it('attaches the token only to same-origin /api requests', () => {
    http.get('/api/profiles').subscribe();
    expect(controller.expectOne('/api/profiles').request.headers.get('Authorization')).toBe(
      'Bearer header.payload.',
    );
  });

  it('does not attach the token to public mock data', () => {
    http.get('/mock-data/profiles.json').subscribe();
    expect(
      controller.expectOne('/mock-data/profiles.json').request.headers.has('Authorization'),
    ).toBe(false);
  });

  it('does not attach the token to external requests', () => {
    http.get('https://example.com/api/profiles').subscribe();
    expect(
      controller.expectOne('https://example.com/api/profiles').request.headers.has('Authorization'),
    ).toBe(false);
  });
});
