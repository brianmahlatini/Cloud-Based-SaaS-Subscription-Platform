import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ApiClientService {
  constructor(private readonly http: HttpClient) {}

  post<TResponse, TBody>(path: string, body: TBody) {
    return this.http.post<TResponse>(`${environment.apiBaseUrl}${path}`, body);
  }

  get<TResponse>(path: string) {
    return this.http.get<TResponse>(`${environment.apiBaseUrl}${path}`);
  }
}
