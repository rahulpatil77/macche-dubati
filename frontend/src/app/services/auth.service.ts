import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { CustomerAuthResponse, CustomerUser, RegisterOtpResponse } from '../models/dubati.model';
import { ApiService } from './api.service';

const CUSTOMER_TOKEN_KEY = 'macche_customer_token';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly api = inject(ApiService);

  private readonly _token = signal<string | null>(this.loadToken());
  private readonly _customer = signal<CustomerUser | null>(null);

  readonly token = this._token.asReadonly();
  readonly customer = this._customer.asReadonly();
  readonly isLoggedIn = computed(() => Boolean(this._token() && this._customer()));
  readonly firstName = computed(() => {
    const name = this._customer()?.full_name?.trim();
    return name ? name.split(/\s+/)[0] : '';
  });

  constructor() {
    if (this._token()) {
      this.refreshProfile();
    }
  }

  private loadToken(): string | null {
    try {
      return localStorage.getItem(CUSTOMER_TOKEN_KEY);
    } catch {
      return null;
    }
  }

  private setSession(res: CustomerAuthResponse): void {
    try {
      localStorage.setItem(CUSTOMER_TOKEN_KEY, res.access_token);
    } catch {
      // Ignore storage errors
    }
    this._token.set(res.access_token);
    this._customer.set(res.customer);
  }

  login(email: string, password: string): Observable<CustomerAuthResponse> {
    return this.api.customerLogin(email, password).pipe(tap((res) => this.setSession(res)));
  }

  requestRegistrationOtp(payload: {
    full_name: string;
    email: string;
    password: string;
    phone?: string;
  }): Observable<RegisterOtpResponse> {
    return this.api.customerRequestOtp(payload);
  }

  verifyRegistrationOtp(email: string, otp: string): Observable<CustomerAuthResponse> {
    return this.api.customerVerifyOtp(email, otp).pipe(tap((res) => this.setSession(res)));
  }

  refreshProfile(): void {
    const t = this._token();
    if (!t) return;
    this.api.customerGetMe(t).subscribe({
      next: (user) => this._customer.set(user),
      error: () => this.logout(),
    });
  }

  updateProfile(payload: Partial<CustomerUser>): Observable<CustomerUser> {
    const t = this._token() || '';
    return this.api.customerUpdateMe(t, payload).pipe(tap((user) => this._customer.set(user)));
  }

  logout(): void {
    try {
      localStorage.removeItem(CUSTOMER_TOKEN_KEY);
    } catch {
      // Ignore
    }
    this._token.set(null);
    this._customer.set(null);
  }
}
