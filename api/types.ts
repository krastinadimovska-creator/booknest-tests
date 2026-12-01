// What the BookNest API sends and accepts (README, "API reference").
// API clients, fixtures and tests import their types from here, so a change in the API
// is fixed in one file and the compiler shows every place that is affected.

export type Role = "admin" | "customer";

export type Genre =
  | "Fiction"
  | "Fantasy"
  | "Science"
  | "History"
  | "Technology"
  | "Kids";

export type OrderStatus = "placed" | "cancelled";

// ---------- Accounts ----------

export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
}

export interface Credentials {
  email: string;
  password: string;
}

export interface RegisterInput extends Credentials {
  name: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

// ---------- Books ----------

export interface Book {
  id: number;
  title: string;
  author: string;
  genre: Genre;
  price: number;
  stock: number;
  inStock: boolean;
  rating: number;
  description: string;
}

// What an admin sends to create a book. The server sets id, inStock and rating.
export interface CreateBookInput {
  title: string;
  author: string;
  genre: Genre;
  price: number;
  stock: number;
  description?: string;
}

// PATCH accepts any subset of the fields.
export type UpdateBookInput = Partial<CreateBookInput>;

// ---------- Cart ----------

export interface CartItem {
  bookId: number;
  title: string;
  price: number;
  quantity: number;
  lineTotal: number;
}

// The price fields that the cart and an order share.
export interface PriceSummary {
  subtotal: number;
  discountPercent: number;
  discount: number;
  shipping: number;
  total: number;
}

export interface Cart extends PriceSummary {
  items: CartItem[];
  itemCount: number;
}

// ---------- Orders ----------

export interface ShippingAddress {
  fullName: string;
  address: string;
  city: string;
  postcode: string;
}

export interface CreateOrderInput {
  promoCode?: string;
  shipping: ShippingAddress;
}

// An order has the cart's lines and prices (but no itemCount), plus its own details.
export interface Order extends PriceSummary {
  id: number;
  userId: number;
  status: OrderStatus;
  createdAt: string;
  shippingAddress: ShippingAddress;
  promoCode: string | null;
  items: CartItem[];
}

// ---------- Errors ----------

// Every error response looks like { "error": "message" }.
export interface ApiError {
  error: string;
}
