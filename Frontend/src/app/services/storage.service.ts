import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class StorageService {
  private tokenKey = environment.tokenKey;
  private userKey = environment.userKey;

  setToken(token: string): void {
    localStorage.setItem(this.tokenKey, token);
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  removeToken(): void {
    localStorage.removeItem(this.tokenKey);
  }

  setUser(user: object): void {
    localStorage.setItem(this.userKey, JSON.stringify(user));
  }

  getUser<T>(): T | null {
    const userStr = localStorage.getItem(this.userKey);
    try {
      return userStr ? (JSON.parse(userStr) as T) : null;
    } catch {
      return null;
    }
  }

  removeUser(): void {
    localStorage.removeItem(this.userKey);
  }

  clear(): void {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.userKey);
  }
}
