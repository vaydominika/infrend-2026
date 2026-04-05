import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class PartnerService {
  private apiUrl = 'http://localhost:3000/api/partners';

  constructor(private http: HttpClient) {}

  getPartners(): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl);
  }

  getPartner(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${id}`);
  }

  createPartner(partner: any): Observable<any> {
    return this.http.post<any>(this.apiUrl, partner);
  }

  updatePartner(id: number, partner: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${id}`, partner);
  }

  deletePartner(id: number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/${id}`);
  }

  addDeposit(id: number, deposit: { amount: number, description: string }): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/${id}/deposit`, deposit);
  }

  getTransactions(id: number, startDate?: string, endDate?: string): Observable<any[]> {
    let params = new HttpParams();
    if (startDate && endDate) {
      params = params.set('startDate', startDate).set('endDate', endDate);
    }
    return this.http.get<any[]>(`${this.apiUrl}/${id}/transactions`, { params });
  }
}
