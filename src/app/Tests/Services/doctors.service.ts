// services/doctors.service.ts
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

export interface ApiResponse {
  success: boolean;
  message: string;
  code: number;
  data: Doctor;
}

export interface DoctorsListResponse {
  data: Doctor[];
  count: number;
  success?: boolean;
  message?: string;
}

@Injectable({
  providedIn: 'root'
})
export class DoctorsService {
  private apiUrl = 'http://localhost:5037/api/Doctors';
  
  // استخدام signals لتخزين البيانات
  private doctorsSignal = signal<Doctor[]>([]);
  private loadingSignal = signal<boolean>(false);
  private errorSignal = signal<string | null>(null);
  
  // Expose signals as readonly
  readonly doctors = this.doctorsSignal.asReadonly();
  readonly loading = this.loadingSignal.asReadonly();
  readonly error = this.errorSignal.asReadonly();

  private doctorsCache: Doctor[] | null = null;
private cacheLoaded = false;
  constructor(private http: HttpClient) {}

  // جلب جميع الأطباء
  getDoctors(): Observable<Doctor[]> {
    this.loadingSignal.set(true);
    this.errorSignal.set(null);
    
    return new Observable(observer => {
      this.http.get<DoctorsListResponse>(this.apiUrl).subscribe({
        next: (response) => {
          const doctors = response.data || [];
          this.doctorsSignal.set(doctors);
          this.loadingSignal.set(false);
          observer.next(doctors);
          observer.complete();
        },
        error: (error) => {
          this.errorSignal.set(error.message || 'حدث خطأ في جلب البيانات');
          this.loadingSignal.set(false);
          observer.error(error);
        }
      });
    });
  }

  // جلب طبيب بواسطة ID
  getDoctorById(id: number): Observable<Doctor> {
    this.loadingSignal.set(true);
    this.errorSignal.set(null);
    
    return new Observable(observer => {
      this.http.get<ApiResponse>(`${this.apiUrl}/${id}`).subscribe({
        next: (response) => {
          if (response.success && response.data) {
            this.loadingSignal.set(false);
            observer.next(response.data);
            observer.complete();
          } else {
            this.errorSignal.set(response.message || 'الطبيب غير موجود');
            this.loadingSignal.set(false);
            observer.error(new Error(response.message));
          }
        },
        error: (error) => {
          this.errorSignal.set(error.message || 'حدث خطأ');
          this.loadingSignal.set(false);
          observer.error(error);
        }
      });
    });
  }

  // إضافة طبيب جديد
  addDoctor(doctor: Partial<Doctor>): Observable<Doctor> {
    this.loadingSignal.set(true);
    this.errorSignal.set(null);
    
    return new Observable(observer => {
      this.http.post<ApiResponse>(this.apiUrl, doctor).subscribe({
        next: (response) => {
          if (response.success && response.data) {
            // تحديث الـ signal بإضافة الطبيب الجديد
            const currentDoctors = this.doctorsSignal();
            this.doctorsSignal.set([...currentDoctors, response.data]);
            this.loadingSignal.set(false);
            observer.next(response.data);
            observer.complete();
          } else {
            this.errorSignal.set(response.message || 'فشل في إضافة الطبيب');
            this.loadingSignal.set(false);
            observer.error(new Error(response.message));
          }
        },
        error: (error) => {
          this.errorSignal.set(error.message || 'حدث خطأ');
          this.loadingSignal.set(false);
          observer.error(error);
        }
      });
    });
  }

  // تحديث بيانات طبيب
  updateDoctor(id: number, doctor: Partial<Doctor>): Observable<Doctor> {
    this.loadingSignal.set(true);
    this.errorSignal.set(null);
    
    return new Observable(observer => {
      this.http.put<ApiResponse>(`${this.apiUrl}/${id}`, doctor).subscribe({
        next: (response) => {
          if (response.success && response.data) {
            // تحديث الـ signal بتعديل الطبيب
            const currentDoctors = this.doctorsSignal();
            const index = currentDoctors.findIndex(d => d.id === id);
            if (index !== -1) {
              currentDoctors[index] = response.data;
              this.doctorsSignal.set([...currentDoctors]);
            }
            this.loadingSignal.set(false);
            observer.next(response.data);
            observer.complete();
          } else {
            this.errorSignal.set(response.message || 'فشل في تحديث الطبيب');
            this.loadingSignal.set(false);
            observer.error(new Error(response.message));
          }
        },
        error: (error) => {
          this.errorSignal.set(error.message || 'حدث خطأ');
          this.loadingSignal.set(false);
          observer.error(error);
        }
      });
    });
  }

  // حذف طبيب
  deleteDoctor(id: number): Observable<boolean> {
    this.loadingSignal.set(true);
    this.errorSignal.set(null);
    
    return new Observable(observer => {
      this.http.delete<{ success: boolean; message: string }>(`${this.apiUrl}/${id}`).subscribe({
        next: (response) => {
          if (response.success) {
            // تحديث الـ signal بحذف الطبيب
            const currentDoctors = this.doctorsSignal();
            const filteredDoctors = currentDoctors.filter(d => d.id !== id);
            this.doctorsSignal.set(filteredDoctors);
            this.loadingSignal.set(false);
            observer.next(true);
            observer.complete();
          } else {
            this.errorSignal.set(response.message || 'فشل في حذف الطبيب');
            this.loadingSignal.set(false);
            observer.next(false);
            observer.complete();
          }
        },
        error: (error) => {
          this.errorSignal.set(error.message || 'حدث خطأ');
          this.loadingSignal.set(false);
          observer.error(error);
        }
      });
    });
  }
}