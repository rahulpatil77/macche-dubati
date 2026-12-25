import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';
import { Order } from '../../models/dubati.model';

@Component({
  selector: 'app-account',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <main class="py-12 sm:py-16 min-h-[75vh] cotton-texture">
      <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        @if (!auth.isLoggedIn()) {
          <div class="max-w-md mx-auto bg-cream rounded-3xl border border-sandDark p-7 sm:p-8 shadow-lift">
            <span class="text-xs font-bold uppercase tracking-widest text-terracotta">Macche Collector Account</span>
            <h1 class="font-serif text-3xl font-bold text-ink mt-1">
              {{ mode() === 'login' ? 'Welcome Back' : 'Create Your Account' }}
            </h1>
            <p class="text-xs sm:text-sm text-inkMuted mt-1.5">
              Track your 1-of-1 dubatis and auto-fill checkout. Guest orders placed with your email are linked automatically.
            </p>

            <div class="mt-5 grid grid-cols-2 bg-sand p-1 rounded-full border border-sandDark text-xs font-semibold">
              <button
                type="button"
                (click)="mode.set('login'); errorMsg.set('')"
                class="py-2 rounded-full transition-colors"
                [ngClass]="mode() === 'login' ? 'bg-indigoDeep text-cream' : 'text-ink'"
              >
                Sign In
              </button>
              <button
                type="button"
                (click)="mode.set('register'); errorMsg.set('')"
                class="py-2 rounded-full transition-colors"
                [ngClass]="mode() === 'register' ? 'bg-indigoDeep text-cream' : 'text-ink'"
              >
                Register
              </button>
            </div>

            @if (errorMsg()) {
              <div class="mt-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">
                {{ errorMsg() }}
              </div>
            }

            @if (mode() === 'login') {
              <form (ngSubmit)="submitLogin()" class="mt-5 space-y-4">
                <div>
                  <label class="block text-xs font-semibold uppercase tracking-wider text-inkMuted mb-1">Email</label>
                  <input type="email" name="email" [(ngModel)]="loginForm.email" required class="w-full px-4 py-2.5 rounded-xl bg-white border border-sandDark text-sm" />
                </div>
                <div>
                  <label class="block text-xs font-semibold uppercase tracking-wider text-inkMuted mb-1">Password</label>
                  <input type="password" name="password" [(ngModel)]="loginForm.password" required class="w-full px-4 py-2.5 rounded-xl bg-white border border-sandDark text-sm" />
                </div>
                <button
                  type="submit"
                  [disabled]="submitting()"
                  class="w-full py-3 rounded-full bg-terracotta text-cream text-sm font-semibold hover:bg-terracottaDark transition-colors"
                >
                  {{ submitting() ? 'Signing In...' : 'Sign In' }}
                </button>
              </form>
            } @else if (!otpSent()) {
              <form (ngSubmit)="requestOtp()" class="mt-5 space-y-3.5">
                <div>
                  <label class="block text-xs font-semibold uppercase tracking-wider text-inkMuted mb-1">Full Name</label>
                  <input type="text" name="full_name" [(ngModel)]="regForm.full_name" required class="w-full px-4 py-2.5 rounded-xl bg-white border border-sandDark text-sm" />
                </div>
                <div>
                  <label class="block text-xs font-semibold uppercase tracking-wider text-inkMuted mb-1">Email</label>
                  <input type="email" name="email" [(ngModel)]="regForm.email" required class="w-full px-4 py-2.5 rounded-xl bg-white border border-sandDark text-sm" />
                </div>
                <div>
                  <label class="block text-xs font-semibold uppercase tracking-wider text-inkMuted mb-1">Phone (Optional)</label>
                  <input type="tel" name="phone" [(ngModel)]="regForm.phone" class="w-full px-4 py-2.5 rounded-xl bg-white border border-sandDark text-sm" />
                </div>
                <div>
                  <label class="block text-xs font-semibold uppercase tracking-wider text-inkMuted mb-1">Password (min 6 chars)</label>
                  <input type="password" name="password" [(ngModel)]="regForm.password" required minlength="6" maxlength="72" class="w-full px-4 py-2.5 rounded-xl bg-white border border-sandDark text-sm" />
                </div>
                <button
                  type="submit"
                  [disabled]="submitting()"
                  class="w-full py-3 rounded-full bg-indigoDeep text-cream text-sm font-semibold hover:bg-terracotta transition-colors"
                >
                  {{ submitting() ? 'Sending OTP...' : 'Send Verification OTP' }}
                </button>
              </form>
            } @else {
              <form (ngSubmit)="verifyOtp()" class="mt-5 space-y-4">
                <div class="p-3.5 rounded-2xl bg-sand/70 border border-sandDark text-xs text-inkMuted">
                  <p>{{ otpMessage() }}</p>
                  @if (devOtpPreview()) {
                    <p class="mt-1.5 font-mono font-bold text-indigoDeep">
                      Dev OTP Code: {{ devOtpPreview() }}
                    </p>
                  }
                </div>
                <div>
                  <label class="block text-xs font-semibold uppercase tracking-wider text-inkMuted mb-1">6-Digit Verification Code</label>
                  <input
                    type="text"
                    name="otp"
                    [(ngModel)]="otpCode"
                    required
                    minlength="6"
                    maxlength="6"
                    inputmode="numeric"
                    placeholder="123456"
                    class="w-full px-4 py-3 rounded-xl bg-white border border-sandDark text-center font-mono text-xl tracking-[0.4em]"
                  />
                </div>
                <button
                  type="submit"
                  [disabled]="submitting()"
                  class="w-full py-3 rounded-full bg-terracotta text-cream text-sm font-semibold hover:bg-terracottaDark transition-colors"
                >
                  {{ submitting() ? 'Verifying...' : 'Verify OTP & Create Account' }}
                </button>
                <div class="flex items-center justify-between text-xs pt-1">
                  <button
                    type="button"
                    (click)="otpSent.set(false); errorMsg.set('')"
                    class="text-inkMuted hover:text-ink font-medium"
                  >
                    ← Edit details
                  </button>
                  <button
                    type="button"
                    [disabled]="submitting()"
                    (click)="requestOtp()"
                    class="text-indigoDeep hover:text-terracotta font-semibold"
                  >
                    Resend OTP
                  </button>
                </div>
              </form>
            }
          </div>
        } @else {
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div>
              <span class="text-xs font-bold uppercase tracking-widest text-terracotta">Collector Account</span>
              <h1 class="font-serif text-3xl font-bold text-ink">
                Namaskara, {{ auth.customer()?.full_name }}
              </h1>
              <p class="text-sm text-inkMuted">{{ auth.customer()?.email }}</p>
            </div>
            <div class="flex items-center gap-3">
              <a routerLink="/track" class="px-4 py-2 rounded-full bg-sand border border-sandDark text-xs font-semibold text-ink hover:bg-sandDark">
                Track Another Order
              </a>
              <button
                type="button"
                (click)="auth.logout()"
                class="px-4 py-2 rounded-full border border-sandDark text-xs font-semibold text-inkMuted hover:text-terracotta"
              >
                Sign Out
              </button>
            </div>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <!-- My Orders -->
            <div class="lg:col-span-7 space-y-4">
              <h2 class="font-serif text-xl font-bold text-ink">My 1-of-1 Orders ({{ orders().length }})</h2>
              @if (orders().length === 0) {
                <div class="bg-cream rounded-3xl border border-sandDark p-8 text-center">
                  <p class="font-serif text-lg font-bold text-ink">No orders yet</p>
                  <p class="text-sm text-inkMuted mt-1">Explore our strictly 1-of-1 hand-stitched blankets.</p>
                  <a routerLink="/" fragment="shop" class="mt-4 inline-block px-6 py-2.5 rounded-full bg-terracotta text-cream text-xs font-semibold">
                    Browse Collection
                  </a>
                </div>
              } @else {
                @for (o of orders(); track o.id) {
                  <div class="bg-cream rounded-2xl border border-sandDark p-5 space-y-3 shadow-soft">
                    <div class="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span class="font-serif font-bold text-lg text-ink">#{{ o.order_number }}</span>
                        <span class="ml-2 text-xs text-inkMuted">{{ o.created_at | date: 'mediumDate' }}</span>
                      </div>
                      <span
                        class="px-3 py-1 rounded-full text-[11px] font-bold uppercase"
                        [ngClass]="{
                          'bg-emerald-100 text-emerald-800': o.status === 'paid' || o.status === 'delivered',
                          'bg-indigoDeep text-cream': o.status === 'shipped',
                          'bg-amber-100 text-amber-800': o.status === 'pending_payment',
                          'bg-stone-200 text-stone-700': o.status === 'cancelled' || o.status === 'expired'
                        }"
                      >
                        {{ o.status.replace('_', ' ') }}
                      </span>
                    </div>

                    <div class="text-sm text-inkMuted">
                      @for (item of o.items; track item.product_id; let last = $last) {
                        <span class="font-medium text-ink">{{ item.product_name }}</span>@if (!last) {, }
                      }
                      • <strong class="text-ink">₹{{ o.subtotal_inr | number: '1.0-0' : 'en-IN' }}</strong>
                    </div>

                    @if (o.courier_name || o.tracking_number) {
                      <div class="p-3 rounded-xl bg-sand/70 border border-sandDark text-xs flex flex-wrap items-center justify-between gap-2">
                        <span>
                          <strong>{{ o.courier_name || 'Courier' }}:</strong> {{ o.tracking_number }}
                        </span>
                        @if (o.tracking_url) {
                          <a [href]="o.tracking_url" target="_blank" rel="noopener noreferrer" class="font-bold text-terracotta hover:underline">
                            Track Package ↗
                          </a>
                        }
                      </div>
                    }
                  </div>
                }
              }
            </div>

            <!-- Saved Shipping Address -->
            <div class="lg:col-span-5 bg-sand/65 rounded-3xl border border-sandDark p-6">
              <h2 class="font-serif text-xl font-bold text-ink mb-4">Saved Delivery Address</h2>
              <form (ngSubmit)="saveAddress()" class="space-y-3 text-sm">
                <div>
                  <label class="block text-xs font-semibold text-inkMuted mb-1">Full Name</label>
                  <input type="text" name="full_name" [(ngModel)]="profileForm.full_name" required class="w-full px-3 py-2 rounded-xl bg-white border border-sandDark" />
                </div>
                <div>
                  <label class="block text-xs font-semibold text-inkMuted mb-1">Phone</label>
                  <input type="tel" name="phone" [(ngModel)]="profileForm.phone" class="w-full px-3 py-2 rounded-xl bg-white border border-sandDark" />
                </div>
                <div>
                  <label class="block text-xs font-semibold text-inkMuted mb-1">Street Address</label>
                  <input type="text" name="default_address" [(ngModel)]="profileForm.default_address" class="w-full px-3 py-2 rounded-xl bg-white border border-sandDark" />
                </div>
                <div class="grid grid-cols-2 gap-3">
                  <div>
                    <label class="block text-xs font-semibold text-inkMuted mb-1">City</label>
                    <input type="text" name="default_city" [(ngModel)]="profileForm.default_city" class="w-full px-3 py-2 rounded-xl bg-white border border-sandDark" />
                  </div>
                  <div>
                    <label class="block text-xs font-semibold text-inkMuted mb-1">State</label>
                    <input type="text" name="default_state" [(ngModel)]="profileForm.default_state" class="w-full px-3 py-2 rounded-xl bg-white border border-sandDark" />
                  </div>
                </div>
                <div>
                  <label class="block text-xs font-semibold text-inkMuted mb-1">PIN Code</label>
                  <input type="text" name="default_pincode" [(ngModel)]="profileForm.default_pincode" class="w-full px-3 py-2 rounded-xl bg-white border border-sandDark" />
                </div>
                <button
                  type="submit"
                  class="w-full py-2.5 rounded-full bg-indigoDeep text-cream font-semibold hover:bg-terracotta transition-colors"
                >
                  Save Address
                </button>
              </form>
            </div>
          </div>
        }
      </div>
    </main>
  `,
})
export class AccountComponent implements OnInit {
  private readonly api = inject(ApiService);
  readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);

  readonly mode = signal<'login' | 'register'>('login');
  readonly submitting = signal(false);
  readonly errorMsg = signal('');
  readonly orders = signal<Order[]>([]);
  readonly otpSent = signal(false);
  readonly otpMessage = signal('');
  readonly devOtpPreview = signal('');

  loginForm = { email: '', password: '' };
  regForm = { full_name: '', email: '', phone: '', password: '' };
  otpCode = '';
  profileForm = {
    full_name: '',
    phone: '',
    default_address: '',
    default_city: '',
    default_state: '',
    default_pincode: '',
  };

  ngOnInit(): void {
    if (this.auth.isLoggedIn()) {
      this.loadCustomerData();
    }
  }

  submitLogin(): void {
    this.submitting.set(true);
    this.errorMsg.set('');
    this.auth.login(this.loginForm.email, this.loginForm.password).subscribe({
      next: () => {
        this.submitting.set(false);
        this.toast.show('Welcome back to Macche Dubati!');
        this.loadCustomerData();
      },
      error: (err) => {
        this.submitting.set(false);
        this.errorMsg.set(err?.error?.detail || 'Invalid email or password.');
      },
    });
  }

  requestOtp(): void {
    this.submitting.set(true);
    this.errorMsg.set('');
    this.auth.requestRegistrationOtp(this.regForm).subscribe({
      next: (res) => {
        this.submitting.set(false);
        this.otpSent.set(true);
        this.otpMessage.set(res.message);
        this.devOtpPreview.set(res.dev_otp || '');
        this.otpCode = '';
        this.toast.show('Verification code sent!');
      },
      error: (err) => {
        this.submitting.set(false);
        this.errorMsg.set(err?.error?.detail || 'Could not send OTP.');
      },
    });
  }

  verifyOtp(): void {
    this.submitting.set(true);
    this.errorMsg.set('');
    this.auth.verifyRegistrationOtp(this.regForm.email, this.otpCode).subscribe({
      next: () => {
        this.submitting.set(false);
        this.otpSent.set(false);
        this.devOtpPreview.set('');
        this.toast.show('Email verified! Account created and past orders linked.');
        this.loadCustomerData();
      },
      error: (err) => {
        this.submitting.set(false);
        this.errorMsg.set(err?.error?.detail || 'Invalid or expired OTP.');
      },
    });
  }

  loadCustomerData(): void {
    const user = this.auth.customer();
    if (user) {
      this.profileForm = {
        full_name: user.full_name,
        phone: user.phone || '',
        default_address: user.default_address || '',
        default_city: user.default_city || '',
        default_state: user.default_state || '',
        default_pincode: user.default_pincode || '',
      };
    }
    const token = this.auth.token();
    if (token) {
      this.api.customerGetMyOrders(token).subscribe({
        next: (data) => this.orders.set(data),
      });
    }
  }

  saveAddress(): void {
    this.auth.updateProfile(this.profileForm).subscribe({
      next: () => this.toast.show('Saved your delivery details!'),
      error: () => this.toast.show('Could not update profile.'),
    });
  }
}
