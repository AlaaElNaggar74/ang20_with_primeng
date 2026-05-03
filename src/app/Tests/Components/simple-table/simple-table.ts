// simple-table.component.ts
import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DoctorsService, Doctor } from '../../Services/doctors.service';
import { Router } from '@angular/router';
import { DoctorsCacheService } from '../../Services/doctorscache.service';

@Component({
  selector: 'app-simple-table',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './simple-table.html',
  styleUrl: './simple-table.scss',
})
export class SimpleTable implements OnInit {
  doctors = signal<Doctor[]>([]);
  loading = signal(false);

  constructor(
    private doctorsService: DoctorsService,
    private _DoctorsCacheService: DoctorsCacheService,
    private router: Router,
  ) {}

  ngOnInit() {
    // debugger
    const state = history.state as { selectedId?: number };

    if (state?.selectedId) {
      this.selectedId.set(state.selectedId);
    }

    this.loadDoctors();
  }

  loadDoctors() {
    this.loading.set(true);
    this._DoctorsCacheService.getDoctors().subscribe({
      next: (doctors) => {
        this.doctors.set(doctors);
        this.loading.set(false);
        setTimeout(() => {
          const el = document.querySelector('.active-row');
          el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 300);
      },
      error: (error) => {
        console.error('Error loading doctors:', error);
        this.loading.set(false);
      },
    });
  }
  selectedId = signal<number | null>(null);

  viewDetails(doctor: Doctor) {
    this.router.navigate(['/doctor-details', doctor.id], {
      state: {
        selectedId: doctor.id,
        fromUrl: 'simple-doctors',
      },
    });
  }
}
