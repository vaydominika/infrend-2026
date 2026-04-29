import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Rental } from './rental';


@Injectable({
  providedIn: 'root'
})
export class RentalService {
  private apiUrl = 'http://localhost:3000/api/rentals';

  constructor(private http: HttpClient) {}

  getRentals(): Observable<Rental[]> {
    return this.http.get<Rental[]>(this.apiUrl);
  }

  startRental(rental: { partnerId: number, machineId: string, startDate?: Date, endDate?: Date }): Observable<Rental> {
    return this.http.post<Rental>(`${this.apiUrl}/start`, rental);
  }

  closeRental(id: number, isIntact: boolean, usePlannedEndDate: boolean = false): Observable<Rental> {
    return this.http.put<Rental>(`${this.apiUrl}/${id}/close`, { isIntact, usePlannedEndDate });
  }

  updateRental(id: number, rental: Partial<Rental>): Observable<Rental> {
    return this.http.put<Rental>(`${this.apiUrl}/${id}`, rental);
  }

  deleteRental(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
