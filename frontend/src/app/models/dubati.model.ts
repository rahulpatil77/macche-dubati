export type DubatiCategory = 'double' | 'single' | 'throw';
export type DubatiStatus = 'available' | 'reserved' | 'sold';
export type DubatiMotif = 'diamonds' | 'florals' | 'temples' | 'stripes';

export interface ProductTheme {
  bg: string;
  patch1: string;
  patch2: string;
  patch3: string;
  accent: string;
  stitch: string;
  motif: DubatiMotif;
}

export interface Product {
  id: string;
  code: string;
  name: string;
  category: DubatiCategory;
  category_label: string;
  price_inr: number;
  sarees_recycled: number;
  dimensions: string;
  weight: string;
  artisan_id?: number | null;
  artisan_name: string;
  palette_name: string;
  story: string;
  artisan_note: string;
  care: string;
  image_url?: string | null;
  theme: ProductTheme;
  status: DubatiStatus;
  reserved_until?: string | null;
  created_at?: string;
}

export interface Artisan {
  id: number;
  name: string;
  initials: string;
  years_craft: number;
  specialty: string;
  quote: string;
  village_ward: string;
  pieces_stitched: number;
  avatar_bg: string;
  avatar_accent: string;
  photo_url?: string | null;
}

export interface CheckoutReserveRequest {
  product_ids: string[];
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_address: string;
  city: string;
  state: string;
  pincode: string;
}

export interface CheckoutReserveResponse {
  order_number: string;
  razorpay_order_id: string;
  razorpay_key_id: string;
  amount_paise: number;
  currency: string;
  subtotal_inr: number;
  total_sarees_rescued: number;
  reserved_until: string;
  is_mock_razorpay: boolean;
}

export interface CheckoutVerifyRequest {
  order_number: string;
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

export interface OrderItem {
  product_id: string;
  product_code: string;
  product_name: string;
  price_inr: number;
  sarees_recycled: number;
}

export interface Order {
  id: number;
  order_number: string;
  customer_id?: number | null;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_address: string;
  city: string;
  state: string;
  pincode: string;
  subtotal_inr: number;
  total_sarees_rescued: number;
  status: string;
  razorpay_order_id?: string | null;
  razorpay_payment_id?: string | null;
  courier_name?: string | null;
  tracking_number?: string | null;
  tracking_url?: string | null;
  shipped_at?: string | null;
  delivered_at?: string | null;
  created_at: string;
  items: OrderItem[];
}

export interface CustomerUser {
  id: number;
  email: string;
  full_name: string;
  phone?: string | null;
  default_address?: string | null;
  default_city?: string | null;
  default_state?: string | null;
  default_pincode?: string | null;
  created_at: string;
}

export interface CustomerAuthResponse {
  access_token: string;
  token_type: string;
  customer: CustomerUser;
}

export interface RegisterOtpResponse {
  sent: boolean;
  email: string;
  expires_in_minutes: number;
  delivery_mode: 'email' | 'dev_preview';
  message: string;
  dev_otp?: string | null;
}

export interface AdminLoginResponse {
  access_token: string;
  token_type: string;
  admin_email: string;
  full_name: string;
}

export interface Subscriber {
  id: number;
  email: string;
  created_at: string;
}
