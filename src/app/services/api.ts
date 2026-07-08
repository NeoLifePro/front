import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { timeout } from 'rxjs';

export type UserRole = 'user' | 'admin' | 'moderation' | 'support';

export interface AuthUser {
  id: number;
  username: string;
  email: string;
  role: UserRole;
  token?: string;
}

export interface LoginRequest {
  login: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  inviteCode: string;
}

export interface PageResponse<T> {
  content: T[];
  number: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface AccountRow {
  profileId: number;
  login: string;
  email: string;
  paroleHash: string;
  farmed: boolean;
  blocked: boolean;
  hasSteamGuard: boolean;
  earnedTotal: number;
  vmName: string | null;
  lastTimeStarted: string | null;
}

export interface AccountInfo {
  total: number;
  farmed: number;
  needFarm: number;
  blocked: number;
}

export interface LastDropInfo {
  itemCount: number;
  ItemsPrice: number;
  UniqueItems: number;
  lastUpdate: string;
}

export interface UniqueItem {
  itemName: string;
  itemWearAndTear: string | null;
  itemCount: number;
  totalPrice: number;
  avgPrice: number;
}

export interface WeeklyDropItem {
  itemName: string;
  itemWearAndTear: string | null;
  profileLogin: string;
  itemCount: number;
  totalPrice: number;
  avgPrice: number;
}

export interface ItemImageResponse {
  imageUrl: string | null;
}

export interface CreateProfileRequest {
  login: string;
  email: string;
  paroleHash: string;
  farmed?: number;
  blocked?: number;
}

export interface ProfileResponse {
  profileId: number;
  userId: number;
  login: string;
  email: string;
  farmed: boolean;
  blocked: boolean;
}

export interface UpdateAccountRequest {
  login?: string;
  email?: string;
  paroleHash?: string;
  farmed?: boolean;
  blocked?: boolean;
}

export interface VmPanelSummaryRow {
  vmName: string;
  active: boolean;
  profileCount: number;
  profileLogins: string[];
  lastTimeStarted: string | null;
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  private get apiBase() {
    if (typeof window !== 'undefined' && ['nx-panel.com', 'www.nx-panel.com'].includes(window.location.hostname)) {
      return 'https://api.nx-panel.com';
    }

    return 'http://45.43.163.112:8080';
  }

  constructor(private readonly http: HttpClient) {}

  me() {
    return this.http.get<AuthUser>(`${this.apiBase}/api/auth/me`);
  }

  login(body: LoginRequest) {
    return this.http.post<AuthUser>(`${this.apiBase}/api/auth/login`, body).pipe(timeout(10000));
  }

  register(body: RegisterRequest) {
    return this.http.post<AuthUser>(`${this.apiBase}/api/auth/register`, body).pipe(timeout(10000));
  }

  logout() {
    return this.http.get(`${this.apiBase}/logout`, { responseType: 'text' });
  }

  accountInfo() {
    return this.http.get<AccountInfo>(`${this.apiBase}/api/accounts/info`);
  }

  accounts(query = '', page = 0, size = 10) {
    let params = new HttpParams().set('page', page).set('size', size);

    if (query.trim()) {
      params = params.set('login', query.trim());
    }

    return this.http.get<PageResponse<AccountRow>>(`${this.apiBase}/api/accounts`, { params });
  }

  createProfile(body: CreateProfileRequest) {
    return this.http.post<ProfileResponse>(`${this.apiBase}/api/profiles`, body);
  }

  updateAccount(profileId: number, body: UpdateAccountRequest) {
    return this.http.put<{ ok: boolean; profileId: number }>(`${this.apiBase}/api/accounts/${profileId}`, body);
  }

  vmSummary() {
    return this.http.get<VmPanelSummaryRow[]>(`${this.apiBase}/api/vm-panels/summary`);
  }

  assignVm(profileLogin: string, vmName: string) {
    return this.http.post(`${this.apiBase}/api/vm-panels/assign`, { profileLogin, vmName }, { responseType: 'text' });
  }

  unassignVm(profileLogin: string) {
    return this.http.delete(`${this.apiBase}/api/vm-panels/unassign`, {
      params: new HttpParams().set('profileLogin', profileLogin),
      responseType: 'text',
    });
  }

  deleteVm(vmName: string) {
    return this.http.delete<{ ok: boolean; deleted: number }>(`${this.apiBase}/api/vm-panels/by-name`, {
      params: new HttpParams().set('vmName', vmName),
    });
  }

  importSteamGuard(profileLogin: string, mafile: File) {
    const form = new FormData();
    form.append('profileLogin', profileLogin);
    form.append('mafile', mafile);
    return this.http.post<{ success: boolean; message: string }>(`${this.apiBase}/api/steamguard/import-by-login`, form);
  }

  lastDropInfo() {
    return this.http.get<LastDropInfo>(`${this.apiBase}/api/lastdrop/infopanel`);
  }

  uniqueItems() {
    return this.http.get<UniqueItem[]>(`${this.apiBase}/api/lastdrop/unique-items`);
  }

  weeklyItems() {
    return this.http.get<WeeklyDropItem[]>(`${this.apiBase}/api/lastdrop/weekly-items`);
  }

  itemImage(name: string) {
    return this.http.get<ItemImageResponse>(`${this.apiBase}/api/steam/item-image`, {
      params: new HttpParams().set('name', name),
    });
  }
}
