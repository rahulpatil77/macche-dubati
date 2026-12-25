import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { ToastService } from '../../services/toast.service';
import { DubatiCategory, DubatiMotif, Order, Product, Subscriber } from '../../models/dubati.model';

const TOKEN_KEY = 'macche_admin_token';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <main class="py-12 min-h-[75vh]">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        @if (!token()) {
          <div class="max-w-md mx-auto bg-cream rounded-3xl border border-sandDark p-8 shadow-lift">
            <span class="text-xs font-bold uppercase tracking-widest text-terracotta">Macche Collective Portal</span>
            <h1 class="font-serif text-3xl font-bold text-ink mt-1">Admin Sign In</h1>
            <p class="text-sm text-inkMuted mt-2">
              Manage 1-of-1 saree blankets, upload new village drops, and fulfill Razorpay orders.
            </p>

            @if (loginError()) {
              <div class="mt-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">
                {{ loginError() }}
              </div>
            }

            <form (ngSubmit)="login()" class="mt-6 space-y-4">
              <div>
                <label class="block text-xs font-semibold uppercase tracking-wider text-inkMuted mb-1">Admin Email</label>
                <input
                  type="email"
                  name="email"
                  [(ngModel)]="loginForm.email"
                  required
                  class="w-full px-4 py-2.5 rounded-xl bg-white border border-sandDark text-sm"
                />
              </div>
              <div>
                <label class="block text-xs font-semibold uppercase tracking-wider text-inkMuted mb-1">Password</label>
                <input
                  type="password"
                  name="password"
                  [(ngModel)]="loginForm.password"
                  required
                  class="w-full px-4 py-2.5 rounded-xl bg-white border border-sandDark text-sm"
                />
              </div>
              <button
                type="submit"
                class="w-full py-3 rounded-full bg-indigoDeep text-cream text-sm font-semibold hover:bg-terracotta transition-colors"
              >
                Sign In to Collective
              </button>
            </form>
          </div>
        } @else {
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div>
              <span class="text-xs font-bold uppercase tracking-widest text-terracotta">Macche Mahila Collective</span>
              <h1 class="font-serif text-3xl font-bold text-ink">1-of-1 Storefront Admin</h1>
            </div>
            <div class="flex items-center gap-3">
              <div class="flex gap-2 bg-sand p-1 rounded-full border border-sandDark">
                <button
                  type="button"
                  (click)="activeTab.set('inventory')"
                  class="px-4 py-2 rounded-full text-xs font-semibold transition-colors"
                  [ngClass]="activeTab() === 'inventory' ? 'bg-indigoDeep text-cream' : 'text-ink'"
                >
                  Inventory ({{ products().length }})
                </button>
                <button
                  type="button"
                  (click)="activeTab.set('orders')"
                  class="px-4 py-2 rounded-full text-xs font-semibold transition-colors"
                  [ngClass]="activeTab() === 'orders' ? 'bg-indigoDeep text-cream' : 'text-ink'"
                >
                  Orders ({{ orders().length }})
                </button>
                <button
                  type="button"
                  (click)="activeTab.set('subscribers')"
                  class="px-4 py-2 rounded-full text-xs font-semibold transition-colors"
                  [ngClass]="activeTab() === 'subscribers' ? 'bg-indigoDeep text-cream' : 'text-ink'"
                >
                  Subscribers ({{ subscribers().length }})
                </button>
              </div>
              <button
                type="button"
                (click)="logout()"
                class="px-4 py-2 rounded-full border border-sandDark text-xs font-semibold text-ink hover:bg-sand"
              >
                Sign Out
              </button>
            </div>
          </div>

          <!-- INVENTORY TAB -->
          @if (activeTab() === 'inventory') {
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <!-- Create New 1-of-1 Drop Form -->
              <div class="lg:col-span-5 bg-sand/65 rounded-3xl border border-sandDark p-6">
                <h2 class="font-serif text-xl font-bold text-ink mb-4">Add New 1-of-1 Dubati</h2>
                <form (ngSubmit)="createDrop()" class="space-y-3 text-sm">
                  <div class="grid grid-cols-2 gap-3">
                    <div>
                      <label class="block text-xs font-semibold text-inkMuted mb-1">Code</label>
                      <input type="text" name="code" [(ngModel)]="newDrop.code" required placeholder="MD-007" class="w-full px-3 py-2 rounded-xl bg-white border border-sandDark" />
                    </div>
                    <div>
                      <label class="block text-xs font-semibold text-inkMuted mb-1">Category</label>
                      <select name="category" [(ngModel)]="newDrop.category" class="w-full px-3 py-2 rounded-xl bg-white border border-sandDark">
                        <option value="double">Double Bed</option>
                        <option value="single">Single Bed</option>
                        <option value="throw">Throws & Wraps</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label class="block text-xs font-semibold text-inkMuted mb-1">Blanket Name</label>
                    <input type="text" name="name" [(ngModel)]="newDrop.name" required placeholder="Ghataprabha Indigo Dubati" class="w-full px-3 py-2 rounded-xl bg-white border border-sandDark" />
                  </div>

                  <div class="grid grid-cols-2 gap-3">
                    <div>
                      <label class="block text-xs font-semibold text-inkMuted mb-1">Price (INR ₹)</label>
                      <input type="number" name="price_inr" [(ngModel)]="newDrop.price_inr" required min="500" class="w-full px-3 py-2 rounded-xl bg-white border border-sandDark" />
                    </div>
                    <div>
                      <label class="block text-xs font-semibold text-inkMuted mb-1">Sarees Recycled</label>
                      <input type="number" name="sarees_recycled" [(ngModel)]="newDrop.sarees_recycled" required min="1" max="12" class="w-full px-3 py-2 rounded-xl bg-white border border-sandDark" />
                    </div>
                  </div>

                  <div class="grid grid-cols-2 gap-3">
                    <div>
                      <label class="block text-xs font-semibold text-inkMuted mb-1">Artisan Name</label>
                      <input type="text" name="artisan_name" [(ngModel)]="newDrop.artisan_name" required placeholder="Shanta Tai" class="w-full px-3 py-2 rounded-xl bg-white border border-sandDark" />
                    </div>
                    <div>
                      <label class="block text-xs font-semibold text-inkMuted mb-1">Palette Name</label>
                      <input type="text" name="palette_name" [(ngModel)]="newDrop.palette_name" required placeholder="Indigo & Ochre" class="w-full px-3 py-2 rounded-xl bg-white border border-sandDark" />
                    </div>
                  </div>

                  <div>
                    <label class="block text-xs font-semibold text-inkMuted mb-1">Dimensions</label>
                    <input type="text" name="dimensions" [(ngModel)]="newDrop.dimensions" required class="w-full px-3 py-2 rounded-xl bg-white border border-sandDark" />
                  </div>

                  <div>
                    <label class="block text-xs font-semibold text-inkMuted mb-1">Weight & Layering</label>
                    <input type="text" name="weight" [(ngModel)]="newDrop.weight" required class="w-full px-3 py-2 rounded-xl bg-white border border-sandDark" />
                  </div>

                  <div>
                    <label class="block text-xs font-semibold text-inkMuted mb-1">Photo Upload (Optional — uses SVG artwork if skipped)</label>
                    <input type="file" accept="image/*" (change)="onFileSelected($event)" class="w-full text-xs text-inkMuted" />
                    @if (newDrop.image_url) {
                      <p class="text-xs text-emerald-800 mt-1">Uploaded: {{ newDrop.image_url }}</p>
                    }
                  </div>

                  <div>
                    <label class="block text-xs font-semibold text-inkMuted mb-1">Story</label>
                    <textarea name="story" [(ngModel)]="newDrop.story" rows="2" required class="w-full px-3 py-2 rounded-xl bg-white border border-sandDark"></textarea>
                  </div>

                  <div>
                    <label class="block text-xs font-semibold text-inkMuted mb-1">Artisan's Note</label>
                    <textarea name="artisan_note" [(ngModel)]="newDrop.artisan_note" rows="2" required class="w-full px-3 py-2 rounded-xl bg-white border border-sandDark"></textarea>
                  </div>

                  <button
                    type="submit"
                    [disabled]="savingDrop()"
                    class="w-full py-3 rounded-full bg-terracotta text-cream font-semibold hover:bg-terracottaDark transition-colors"
                  >
                    {{ savingDrop() ? 'Publishing...' : 'Publish 1-of-1 Drop' }}
                  </button>
                </form>
              </div>

              <!-- Inventory Table -->
              <div class="lg:col-span-7 space-y-3">
                @for (p of products(); track p.id) {
                  <div class="bg-cream rounded-2xl border border-sandDark p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <div class="flex items-center gap-2">
                        <span class="text-xs font-bold text-terracotta">{{ p.code }}</span>
                        <span
                          class="px-2 py-0.5 rounded-full text-[11px] font-bold uppercase"
                          [ngClass]="{
                            'bg-emerald-100 text-emerald-800': p.status === 'available',
                            'bg-amber-100 text-amber-800': p.status === 'reserved',
                            'bg-stone-200 text-stone-700': p.status === 'sold'
                          }"
                        >
                          {{ p.status }}
                        </span>
                      </div>
                      <h3 class="font-serif text-lg font-bold text-ink">{{ p.name }}</h3>
                      <p class="text-xs text-inkMuted">
                        {{ p.category_label }} • ₹{{ p.price_inr | number: '1.0-0' : 'en-IN' }} • {{ p.artisan_name }}
                      </p>
                    </div>
                    <div class="flex items-center gap-2">
                      <select
                        [ngModel]="p.status"
                        (ngModelChange)="changeProductStatus(p.id, $event)"
                        class="px-3 py-1.5 rounded-xl bg-sand border border-sandDark text-xs font-semibold"
                      >
                        <option value="available">Available</option>
                        <option value="reserved">Reserved</option>
                        <option value="sold">Sold</option>
                      </select>
                      @if (p.status !== 'sold') {
                        <button
                          type="button"
                          (click)="deleteDrop(p.id)"
                          class="px-3 py-1.5 rounded-xl border border-red-200 text-red-700 text-xs font-semibold hover:bg-red-50"
                        >
                          Delete
                        </button>
                      }
                    </div>
                  </div>
                }
              </div>
            </div>
          }

          <!-- ORDERS TAB -->
          @if (activeTab() === 'orders') {
            <div class="space-y-4">
              @if (orders().length === 0) {
                <p class="text-sm text-inkMuted">No orders yet.</p>
              }
              @for (o of orders(); track o.id) {
                <div class="bg-cream rounded-2xl border border-sandDark p-5 space-y-3">
                  <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div class="space-y-1">
                      <div class="flex items-center gap-2.5">
                        <span class="font-serif font-bold text-lg text-ink">#{{ o.order_number }}</span>
                        <span class="px-2.5 py-0.5 rounded-full bg-indigoDeep text-cream text-[11px] font-bold uppercase">
                          {{ o.status }}
                        </span>
                      </div>
                      <p class="text-sm font-medium text-ink">
                        {{ o.customer_name }} • {{ o.customer_phone }} • {{ o.customer_email }}
                      </p>
                      <p class="text-xs text-inkMuted">
                        {{ o.shipping_address }}, {{ o.city }}, {{ o.state }} — {{ o.pincode }}
                      </p>
                      <p class="text-xs text-terracotta font-semibold">
                        Pieces: @for (item of o.items; track item.product_id; let last = $last) {
                          {{ item.product_name }} ({{ item.product_code }})@if (!last) {, }
                        }
                        • Total ₹{{ o.subtotal_inr | number: '1.0-0' : 'en-IN' }}
                      </p>
                    </div>
                  </div>

                  <div class="grid grid-cols-1 sm:grid-cols-4 gap-2.5 pt-3 border-t border-sandDark/60 text-xs">
                    <select
                      [(ngModel)]="o.status"
                      class="px-3 py-2 rounded-xl bg-sand border border-sandDark font-semibold"
                    >
                      <option value="pending_payment">pending_payment</option>
                      <option value="paid">paid</option>
                      <option value="shipped">shipped</option>
                      <option value="delivered">delivered</option>
                      <option value="cancelled">cancelled</option>
                    </select>
                    <input
                      type="text"
                      [(ngModel)]="o.courier_name"
                      placeholder="Courier (e.g. Delhivery)"
                      class="px-3 py-2 rounded-xl bg-white border border-sandDark"
                    />
                    <input
                      type="text"
                      [(ngModel)]="o.tracking_number"
                      placeholder="AWB / Tracking #"
                      class="px-3 py-2 rounded-xl bg-white border border-sandDark"
                    />
                    <div class="flex gap-2">
                      <input
                        type="url"
                        [(ngModel)]="o.tracking_url"
                        placeholder="Tracking URL (optional)"
                        class="flex-1 min-w-0 px-3 py-2 rounded-xl bg-white border border-sandDark"
                      />
                      <button
                        type="button"
                        (click)="saveOrderUpdate(o)"
                        class="px-4 py-2 rounded-xl bg-indigoDeep text-cream font-semibold hover:bg-terracotta transition-colors shrink-0"
                      >
                        Save
                      </button>
                    </div>
                  </div>
                </div>
              }
            </div>
          }

          <!-- SUBSCRIBERS TAB -->
          @if (activeTab() === 'subscribers') {
            <div class="bg-cream rounded-2xl border border-sandDark p-6">
              <h2 class="font-serif text-xl font-bold text-ink mb-4">Early Access Drop List</h2>
              @if (subscribers().length === 0) {
                <p class="text-sm text-inkMuted">No subscribers yet.</p>
              } @else {
                <ul class="divide-y divide-sandDark/60 text-sm">
                  @for (s of subscribers(); track s.id) {
                    <li class="py-2.5 flex items-center justify-between">
                      <span class="font-medium text-ink">{{ s.email }}</span>
                      <span class="text-xs text-inkMuted">{{ s.created_at | date: 'mediumDate' }}</span>
                    </li>
                  }
                </ul>
              }
            </div>
          }
        }
      </div>
    </main>
  `,
})
export class AdminComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly toast = inject(ToastService);

  readonly token = signal<string>(localStorage.getItem(TOKEN_KEY) || '');
  readonly activeTab = signal<'inventory' | 'orders' | 'subscribers'>('inventory');
  readonly products = signal<Product[]>([]);
  readonly orders = signal<Order[]>([]);
  readonly subscribers = signal<Subscriber[]>([]);
  readonly loginError = signal('');
  readonly savingDrop = signal(false);

  loginForm = { email: 'admin@macchedubati.in', password: '' };

  newDrop: {
    code: string;
    name: string;
    category: DubatiCategory;
    price_inr: number;
    sarees_recycled: number;
    dimensions: string;
    weight: string;
    artisan_name: string;
    palette_name: string;
    story: string;
    artisan_note: string;
    care: string;
    image_url: string;
    theme: {
      bg: string;
      patch1: string;
      patch2: string;
      patch3: string;
      accent: string;
      stitch: string;
      motif: DubatiMotif;
    };
  } = {
    code: '',
    name: '',
    category: 'double',
    price_inr: 3500,
    sarees_recycled: 5,
    dimensions: '90" × 100" (228 × 254 cm)',
    weight: 'Semi-thick all-season cotton • 5 layers (~1.7 kg)',
    artisan_name: 'Shanta Tai',
    palette_name: 'Terracotta & Indigo',
    story: '',
    artisan_note: '',
    care: 'Gentle cold wash with mild soap. Line dry in shade.',
    image_url: '',
    theme: {
      bg: '#B85032',
      patch1: '#D49A2A',
      patch2: '#1E2F4D',
      patch3: '#EFE6D8',
      accent: '#264C44',
      stitch: '#FAF6F0',
      motif: 'diamonds',
    },
  };

  ngOnInit(): void {
    if (this.token()) {
      this.refreshAll();
    }
  }

  login(): void {
    this.loginError.set('');
    this.api.adminLogin(this.loginForm.email, this.loginForm.password).subscribe({
      next: (res) => {
        localStorage.setItem(TOKEN_KEY, res.access_token);
        this.token.set(res.access_token);
        this.refreshAll();
      },
      error: (err) => {
        this.loginError.set(err?.error?.detail || 'Sign in failed.');
      },
    });
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    this.token.set('');
  }

  refreshAll(): void {
    const t = this.token();
    if (!t) return;
    this.api.getProducts().subscribe((data) => this.products.set(data));
    this.api.adminGetOrders(t).subscribe({
      next: (data) => this.orders.set(data),
      error: () => this.logout(),
    });
    this.api.adminGetSubscribers(t).subscribe((data) => this.subscribers.set(data));
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    this.api.adminUploadImage(this.token(), file).subscribe({
      next: (res) => {
        this.newDrop.image_url = res.url;
        this.toast.show('Photo uploaded!');
      },
      error: () => this.toast.show('Image upload failed.'),
    });
  }

  createDrop(): void {
    this.savingDrop.set(true);
    this.api.adminCreateProduct(this.token(), this.newDrop).subscribe({
      next: () => {
        this.savingDrop.set(false);
        this.toast.show('Published new 1-of-1 Dubati!');
        this.newDrop.code = '';
        this.newDrop.name = '';
        this.newDrop.story = '';
        this.newDrop.artisan_note = '';
        this.newDrop.image_url = '';
        this.refreshAll();
      },
      error: (err) => {
        this.savingDrop.set(false);
        this.toast.show(err?.error?.detail || 'Could not publish drop.');
      },
    });
  }

  changeProductStatus(id: string, status: 'available' | 'reserved' | 'sold'): void {
    this.api.adminUpdateProduct(this.token(), id, { status }).subscribe({
      next: () => {
        this.toast.show(`Updated status to ${status}`);
        this.refreshAll();
      },
    });
  }

  deleteDrop(id: string): void {
    this.api.adminDeleteProduct(this.token(), id).subscribe({
      next: () => {
        this.toast.show('Piece removed');
        this.refreshAll();
      },
      error: (err) => this.toast.show(err?.error?.detail || 'Cannot delete piece'),
    });
  }

  saveOrderUpdate(order: Order): void {
    this.api
      .adminUpdateOrderStatus(this.token(), order.order_number, {
        status: order.status,
        courier_name: order.courier_name || null,
        tracking_number: order.tracking_number || null,
        tracking_url: order.tracking_url || null,
      })
      .subscribe({
        next: () => {
          this.toast.show(`Order #${order.order_number} updated (${order.status})`);
          this.refreshAll();
        },
        error: () => this.toast.show('Could not update order.'),
      });
  }
}
