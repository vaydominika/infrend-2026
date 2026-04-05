import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class RentalService {
  private apiUrl = 'http://localhost:3000/api/rentals';

  constructor(private http: HttpClient) {}

  getRentals(): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl);
  }

  startRental(rental: { partnerId: number, machineId: string, startDate?: Date, endDate?: Date }): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/start`, rental);
  }

  closeRental(id: number, isIntact: boolean, usePlannedEndDate: boolean = false): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${id}/close`, { isIntact, usePlannedEndDate });
  }

  updateRental(id: number, rental: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${id}`, rental);
  }

  deleteRental(id: number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/${id}`);
  }
}
