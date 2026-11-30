import { type APIRequestContext, type APIResponse } from '@playwright/test';
import { type Booking } from '../schemas/booking';

export interface Credentials {
  username: string;
  password: string;
}

/** Thin typed wrapper over the Booking API. Returns raw responses so tests own the assertions. */
export class BookingClient {
  constructor(
    private readonly request: APIRequestContext,
    private readonly token?: string,
  ) {}

  private authHeaders(token = this.token): Record<string, string> {
    return token ? { Cookie: `token=${token}` } : {};
  }

  ping(): Promise<APIResponse> {
    return this.request.get('/ping');
  }

  createToken(credentials: Credentials): Promise<APIResponse> {
    return this.request.post('/auth', { data: credentials });
  }

  listIds(filters: Record<string, string> = {}): Promise<APIResponse> {
    return this.request.get('/booking', { params: filters });
  }

  get(id: number): Promise<APIResponse> {
    return this.request.get(`/booking/${id}`);
  }

  create(booking: Partial<Booking>): Promise<APIResponse> {
    return this.request.post('/booking', { data: booking });
  }

  update(id: number, booking: Booking, token?: string): Promise<APIResponse> {
    return this.request.put(`/booking/${id}`, { data: booking, headers: this.authHeaders(token) });
  }

  partialUpdate(id: number, patch: Partial<Booking>, token?: string): Promise<APIResponse> {
    return this.request.patch(`/booking/${id}`, { data: patch, headers: this.authHeaders(token) });
  }

  delete(id: number, token?: string): Promise<APIResponse> {
    return this.request.delete(`/booking/${id}`, { headers: this.authHeaders(token) });
  }
}
