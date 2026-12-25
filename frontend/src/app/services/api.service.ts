import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  AdminLoginResponse,
  Artisan,
  CheckoutReserveRequest,
  CheckoutReserveResponse,
  CheckoutVerifyRequest,
  CustomerAuthResponse,
  CustomerUser,
  Order,
  Product,
  RegisterOtpResponse,
  Subscriber,
} from '../models/dubati.model';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiUrl;

  resolveImageUrl(url?: string | null): string | null {
    if (!url) return null;
    if (url.startsWith('http://') || url.startsWith('https://')) return url;
    return `${this.baseUrl}${url.startsWith('/') ? '' : '/'}${url}`;
  }

  private authHeaders(token: string): HttpHeaders {
    return new HttpHeaders({ Authorization: `Bearer ${token}` });
  }

  getProducts(category = 'all'): Observable<Product[]> {
    const query = category && category !== 'all' ? `?category=${encodeURIComponent(category)}` : '';
    return this.http.get<Product[]>(`${this.baseUrl}/api/products${query}`);
  }

  getProduct(id: string): Observable<Product> {
    return this.http.get<Product>(`${this.baseUrl}/api/products/${encodeURIComponent(id)}`);
  }

  getArtisans(): Observable<Artisan[]> {
    return this.http.get<Artisan[]>(`${this.baseUrl}/api/artisans`);
  }

  reserveCheckout(
    payload: CheckoutReserveRequest,
    customerToken?: string | null
  ): Observable<CheckoutReserveResponse> {
    const headers = customerToken ? this.authHeaders(customerToken) : undefined;
    return this.http.post<CheckoutReserveResponse>(
      `${this.baseUrl}/api/checkout/reserve`,
      payload,
      headers ? { headers } : {}
    );
  }

  trackOrder(orderNumber: string, contact: string): Observable<Order> {
    return this.http.post<Order>(`${this.baseUrl}/api/orders/track`, {
      order_number: orderNumber,
      contact,
    });
  }

  // ==================== CUSTOMER AUTH & ORDERS ====================
  customerRequestOtp(payload: {
    full_name: string;
    email: string;
    password: string;
    phone?: string;
  }): Observable<RegisterOtpResponse> {
    return this.http.post<RegisterOtpResponse>(
      `${this.baseUrl}/api/auth/register/request-otp`,
      payload
    );
  }

  customerVerifyOtp(email: string, otp: string): Observable<CustomerAuthResponse> {
    return this.http.post<CustomerAuthResponse>(
      `${this.baseUrl}/api/auth/register/verify-otp`,
      { email, otp }
    );
  }

  customerLogin(email: string, password: string): Observable<CustomerAuthResponse> {
    return this.http.post<CustomerAuthResponse>(`${this.baseUrl}/api/auth/login`, {
      email,
      password,
    });
  }

  customerGetMe(token: string): Observable<CustomerUser> {
    return this.http.get<CustomerUser>(`${this.baseUrl}/api/auth/me`, {
      headers: this.authHeaders(token),
    });
  }

  customerUpdateMe(
    token: string,
    payload: Partial<CustomerUser>
  ): Observable<CustomerUser> {
    return this.http.patch<CustomerUser>(`${this.baseUrl}/api/auth/me`, payload, {
      headers: this.authHeaders(token),
    });
  }

  customerGetMyOrders(token: string): Observable<Order[]> {
    return this.http.get<Order[]>(`${this.baseUrl}/api/my-orders`, {
      headers: this.authHeaders(token),
    });
  }

  verifyPayment(payload: CheckoutVerifyRequest): Observable<Order> {
    return this.http.post<Order>(`${this.baseUrl}/api/checkout/verify`, payload);
  }

  cancelReservation(orderNumber: string): Observable<{ status: string; released: boolean }> {
    return this.http.post<{ status: string; released: boolean }>(
      `${this.baseUrl}/api/checkout/cancel`,
      { order_number: orderNumber }
    );
  }

  subscribeNewsletter(email: string): Observable<{ subscribed: boolean; message: string }> {
    return this.http.post<{ subscribed: boolean; message: string }>(
      `${this.baseUrl}/api/newsletter`,
      { email }
    );
  }

  // ==================== ADMIN ENDPOINTS ====================
  adminLogin(email: string, password: string): Observable<AdminLoginResponse> {
    return this.http.post<AdminLoginResponse>(`${this.baseUrl}/api/admin/login`, {
      email,
      password,
    });
  }

  adminUploadImage(token: string, file: File): Observable<{ url: string }> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<{ url: string }>(`${this.baseUrl}/api/admin/upload`, formData, {
      headers: this.authHeaders(token),
    });
  }

  adminCreateProduct(token: string, payload: Partial<Product>): Observable<Product> {
    return this.http.post<Product>(`${this.baseUrl}/api/admin/products`, payload, {
      headers: this.authHeaders(token),
    });
  }

  adminUpdateProduct(token: string, id: string, payload: Partial<Product>): Observable<Product> {
    return this.http.patch<Product>(
      `${this.baseUrl}/api/admin/products/${encodeURIComponent(id)}`,
      payload,
      { headers: this.authHeaders(token) }
    );
  }

  adminDeleteProduct(token: string, id: string): Observable<{ deleted: boolean }> {
    return this.http.delete<{ deleted: boolean }>(
      `${this.baseUrl}/api/admin/products/${encodeURIComponent(id)}`,
      { headers: this.authHeaders(token) }
    );
  }

  adminGetOrders(token: string): Observable<Order[]> {
    return this.http.get<Order[]>(`${this.baseUrl}/api/admin/orders`, {
      headers: this.authHeaders(token),
    });
  }

  adminUpdateOrderStatus(
    token: string,
    orderNumber: string,
    payload: {
      status: string;
      courier_name?: string | null;
      tracking_number?: string | null;
      tracking_url?: string | null;
    }
  ): Observable<Order> {
    return this.http.patch<Order>(
      `${this.baseUrl}/api/admin/orders/${encodeURIComponent(orderNumber)}`,
      payload,
      { headers: this.authHeaders(token) }
    );
  }

  adminGetSubscribers(token: string): Observable<Subscriber[]> {
    return this.http.get<Subscriber[]>(`${this.baseUrl}/api/admin/subscribers`, {
      headers: this.authHeaders(token),
    });
  }
}
