import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, catchError, map, shareReplay, throwError } from 'rxjs';

interface DemoCredential {
  username: string;
  password: string;
  displayName: string;
  accessToken: string;
}

export interface DemoSession {
  username: string;
  displayName: string;
  accessToken: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private credentials?: Observable<DemoCredential[]>;
  readonly session = signal<DemoSession | null>(null);
  readonly isAuthenticated = computed(() => this.session() !== null);

  login(username: string, password: string): Observable<DemoSession> {
    return this.loadCredentials().pipe(
      map((users) => {
        const user = users.find(
          (credential) =>
            credential.username.toLowerCase() === username.trim().toLowerCase() &&
            credential.password === password,
        );
        if (!user) throw new Error('INVALID_CREDENTIALS');

        const session: DemoSession = {
          username: user.username,
          displayName: user.displayName,
          accessToken: user.accessToken,
        };
        this.session.set(session);
        return session;
      }),
    );
  }

  private loadCredentials(): Observable<DemoCredential[]> {
    if (!this.credentials) {
      this.credentials = this.http.get<unknown>('/mock-data/demo-users.json').pipe(
        map((payload) => {
          if (
            !Array.isArray(payload) ||
            !payload.every(
              (item) =>
                typeof item === 'object' &&
                item !== null &&
                typeof item['username'] === 'string' &&
                typeof item['password'] === 'string' &&
                typeof item['displayName'] === 'string' &&
                typeof item['accessToken'] === 'string',
            )
          ) {
            throw new Error('INVALID_DEMO_CREDENTIALS_DATA');
          }
          return payload as DemoCredential[];
        }),
        catchError((error) => {
          this.credentials = undefined;
          return throwError(() => error);
        }),
        shareReplay({ bufferSize: 1, refCount: false }),
      );
    }
    return this.credentials;
  }

  logout(): void {
    this.session.set(null);
  }
}
