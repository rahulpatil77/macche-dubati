import { Injectable, computed, signal } from '@angular/core';
import { Product } from '../models/dubati.model';

const STORAGE_KEY = 'macche_dubati_bag_v1';

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly _items = signal<Product[]>(this.loadFromStorage());
  readonly isDrawerOpen = signal(false);

  readonly items = this._items.asReadonly();
  readonly count = computed(() => this._items().length);
  readonly subtotal = computed(() =>
    this._items().reduce((sum, item) => sum + item.price_inr, 0)
  );
  readonly totalSareesRescued = computed(() =>
    this._items().reduce((sum, item) => sum + item.sarees_recycled, 0)
  );

  private loadFromStorage(): Product[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  private saveToStorage(items: Product[]): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }

  hasItem(productId: string): boolean {
    return this._items().some((item) => item.id === productId);
  }

  addItem(product: Product): { added: boolean; reason?: string } {
    if (product.status !== 'available') {
      return {
        added: false,
        reason: `"${product.name}" is already ${product.status} (1 of 1).`,
      };
    }
    if (this.hasItem(product.id)) {
      return {
        added: false,
        reason: `"${product.name}" is a 1-of-1 piece and is already in your bag.`,
      };
    }
    const next = [...this._items(), product];
    this._items.set(next);
    this.saveToStorage(next);
    return { added: true };
  }

  removeItem(productId: string): void {
    const next = this._items().filter((item) => item.id !== productId);
    this._items.set(next);
    this.saveToStorage(next);
  }

  syncWithLiveProducts(liveProducts: Product[]): void {
    const availableMap = new Map(
      liveProducts.filter((p) => p.status === 'available').map((p) => [p.id, p])
    );
    const synced = this._items()
      .map((item) => availableMap.get(item.id))
      .filter((item): item is Product => Boolean(item));
    if (synced.length !== this._items().length) {
      this._items.set(synced);
      this.saveToStorage(synced);
    }
  }

  clear(): void {
    this._items.set([]);
    this.saveToStorage([]);
  }

  openDrawer(): void {
    this.isDrawerOpen.set(true);
  }

  closeDrawer(): void {
    this.isDrawerOpen.set(false);
  }
}
