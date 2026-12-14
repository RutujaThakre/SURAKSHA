import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it, beforeEach, afterEach } from 'vitest';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let auth: AuthService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    auth = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('loads the public synthetic credentials and keeps the returned session in memory', () => {
    let result: unknown;
    auth.login('analyst', 'CrimeTrackDemo2026!').subscribe((session) => (result = session));
    http.expectOne('/mock-data/demo-users.json').flush([
      {
        username: 'analyst',
        password: 'CrimeTrackDemo2026!',
        displayName: 'Demo Analyst',
        accessToken: 'header.payload.',
      },
    ]);

    expect(result).toEqual({
      username: 'analyst',
      displayName: 'Demo Analyst',
      accessToken: 'header.payload.',
    });
    expect(auth.session()?.accessToken).toBe('header.payload.');
  });

  it('rejects credentials that do not match the fixture', () => {
    let error: unknown;
    auth.login('analyst', 'wrong-password').subscribe({ error: (value) => (error = value) });
    http.expectOne('/mock-data/demo-users.json').flush([
      {
        username: 'analyst',
        password: 'CrimeTrackDemo2026!',
        displayName: 'Demo Analyst',
        accessToken: 'header.payload.',
      },
    ]);

    expect(error).toMatchObject({ message: 'INVALID_CREDENTIALS' });
    expect(auth.session()).toBeNull();
  });

  it('clears the in-memory session on logout', () => {
    auth.session.set({
      username: 'analyst',
      displayName: 'Demo Analyst',
      accessToken: 'header.payload.',
    });

    auth.logout();

    expect(auth.session()).toBeNull();
    expect(auth.isAuthenticated()).toBe(false);
  });
});
