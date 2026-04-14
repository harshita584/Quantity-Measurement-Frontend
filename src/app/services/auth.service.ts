import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = 'http://localhost:8080/api/v1/auth';

  private loggedInSource = new BehaviorSubject<boolean>(false);
  isLoggedIn$ = this.loggedInSource.asObservable();

  private currentUserSource = new BehaviorSubject<any>(null);
  currentUser$ = this.currentUserSource.asObservable();

  constructor(private http: HttpClient) {
    const savedToken = localStorage.getItem('qm_user_token');
    if (savedToken) {
      this.loggedInSource.next(true);
    }
  }

  login(email: string, pass: string): Observable<string> {
    return this.http.post(`${this.apiUrl}/login`, { email, password: pass }, { responseType: 'text' }).pipe(
      tap((token: string) => {
        this.setSession(token, email);
      }),
      catchError(err => throwError(() => new Error('Invalid email or password')))
    );
  }

  signup(email: string, pass: string): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/signup`, { email, password: pass }).pipe(
      tap(() => {
        // Automatically rely on UI routing back to login, or just store a mock session?
        // Let's force them back to login page logic or manually login.
      }),
      catchError(err => throwError(() => new Error(err.error?.message || 'Email already registered or invalid payload')))
    );
  }

  logout() {
    this.loggedInSource.next(false);
    this.currentUserSource.next(null);
    localStorage.removeItem('qm_user_token');
  }

  private setSession(token: string, email: string) {
    this.loggedInSource.next(true);
    this.currentUserSource.next({ email });
    localStorage.setItem('qm_user_token', token);
  }
}
