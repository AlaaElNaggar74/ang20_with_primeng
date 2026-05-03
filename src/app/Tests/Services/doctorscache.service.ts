import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Doctor {
  id: number;
  name: string;
  address: string;
  gender: string;
  age: number;
  title: string;
  city: string;
  pincode: number;
  hospitalization: string;
  phone: string;
}

export interface DoctorsListResponse {
  data: Doctor[];
  count: number;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

@Injectable({
  providedIn: 'root',
})
export class DoctorsCacheService {
  private apiUrl = 'http://localhost:5037/api/Doctors';

  // =========================
  // Signals (UI State)
  // =========================
  private doctorsSignal = signal<Doctor[]>([]);
  private loadingSignal = signal<boolean>(false);
  private errorSignal = signal<string | null>(null);

  readonly doctors = this.doctorsSignal.asReadonly();
  readonly loading = this.loadingSignal.asReadonly();
  readonly error = this.errorSignal.asReadonly();

  // =========================
  // Cache Layer
  // =========================
  private doctorsCache: Doctor[] | null = null;
  private cacheLoaded = false;

  constructor(private http: HttpClient) {}

  // =========================
  // GET ALL (with cache)
  // =========================
  getDoctors(forceRefresh: boolean = false): Observable<Doctor[]> {
    this.loadingSignal.set(true);
    this.errorSignal.set(null);

    // 🔥 Return from cache
    if (this.cacheLoaded && this.doctorsCache && !forceRefresh) {
      this.loadingSignal.set(false);
      this.doctorsSignal.set(this.doctorsCache);

      return new Observable((observer) => {
        observer.next(this.doctorsCache!);
        observer.complete();
      });
    }

    // 🔥 API Call
    return new Observable((observer) => {
      this.http.get<DoctorsListResponse>(this.apiUrl).subscribe({
        next: (response) => {
          const doctors = response.data || [];

          // Cache it
          this.doctorsCache = doctors;
          this.cacheLoaded = true;

          // Update signal
          this.doctorsSignal.set(doctors);

          this.loadingSignal.set(false);
          observer.next(doctors);
          observer.complete();
        },
        error: (error) => {
          this.errorSignal.set(error.message || 'Error loading doctors');
          this.loadingSignal.set(false);
          observer.error(error);
        },
      });
    });
  }

  // =========================
  // GET BY ID
  // =========================
  getDoctorById(id: number): Observable<Doctor> {
    this.loadingSignal.set(true);
    this.errorSignal.set(null);

    return new Observable((observer) => {
      this.http.get<ApiResponse<Doctor>>(`${this.apiUrl}/${id}`).subscribe({
        next: (res) => {
          this.loadingSignal.set(false);
          observer.next(res.data);
          observer.complete();
        },
        error: (err) => {
          this.loadingSignal.set(false);
          this.errorSignal.set(err.message);
          observer.error(err);
        },
      });
    });
  }

  // =========================
  // ADD
  // =========================
  addDoctor(doctor: Partial<Doctor>): Observable<Doctor> {
    this.loadingSignal.set(true);

    return new Observable((observer) => {
      this.http.post<ApiResponse<Doctor>>(this.apiUrl, doctor).subscribe({
        next: (res) => {
          const newDoctor = res.data;

          const updated = [...this.doctorsSignal(), newDoctor];
          this.doctorsSignal.set(updated);

          // update cache
          this.doctorsCache = updated;

          this.loadingSignal.set(false);
          observer.next(newDoctor);
          observer.complete();
        },
        error: (err) => {
          this.loadingSignal.set(false);
          this.errorSignal.set(err.message);
          observer.error(err);
        },
      });
    });
  }

  // =========================
  // UPDATE
  // =========================
  updateDoctor(id: number, doctor: Partial<Doctor>): Observable<Doctor> {
    this.loadingSignal.set(true);

    return new Observable((observer) => {
      this.http.put<ApiResponse<Doctor>>(`${this.apiUrl}/${id}`, doctor).subscribe({
        next: (res) => {
          const updatedDoctor = res.data;

          const updated = this.doctorsSignal().map((d) =>
            d.id === id ? updatedDoctor : d
          );

          this.doctorsSignal.set(updated);
          this.doctorsCache = updated;

          this.loadingSignal.set(false);
          observer.next(updatedDoctor);
          observer.complete();
        },
        error: (err) => {
          this.loadingSignal.set(false);
          this.errorSignal.set(err.message);
          observer.error(err);
        },
      });
    });
  }

  // =========================
  // DELETE
  // =========================
  deleteDoctor(id: number): Observable<boolean> {
    this.loadingSignal.set(true);

    return new Observable((observer) => {
      this.http.delete<any>(`${this.apiUrl}/${id}`).subscribe({
        next: () => {
          const updated = this.doctorsSignal().filter((d) => d.id !== id);

          this.doctorsSignal.set(updated);
          this.doctorsCache = updated;

          this.loadingSignal.set(false);
          observer.next(true);
          observer.complete();
        },
        error: (err) => {
          this.loadingSignal.set(false);
          this.errorSignal.set(err.message);
          observer.error(err);
        },
      });
    });
  }

  // =========================
  // CACHE CONTROL
  // =========================
  refresh(): Observable<Doctor[]> {
    this.cacheLoaded = false;
    this.doctorsCache = null;
    return this.getDoctors(true);
  }

  clearCache() {
    this.cacheLoaded = false;
    this.doctorsCache = null;
  }
}