// doctors-details.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { DoctorsService, Doctor } from '../../Services/doctors.service';

@Component({
  selector: 'app-doctors-details',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './doctors-details.html',
  styleUrl: './doctors-details.scss',
})
export class DoctorsDetails implements OnInit {
  doctor: Doctor | null = null;
  loading = false;
  currentPage: number = 0;
  backingUrl:string ='';
  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private doctorsService: DoctorsService,
  ) {}
  idDetails: number = 0;
  ngOnInit() {
    const state = history.state as {
      page?: number;
      fromUrl?: string;
    };

    this.currentPage = state?.page ?? 0;
    this.backingUrl = state?.fromUrl ?? '';
    
    this.idDetails = this.route.snapshot.params['id'];
    // debugger
    const id = this.route.snapshot.params['id'];
    if (id) {
      this.loadDoctorDetails(+id);
    }
    
  }

  loadDoctorDetails(id: number) {
    this.loading = true;
    this.doctorsService.getDoctorById(id).subscribe({
      next: (doctor) => {
        this.doctor = doctor;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading doctor:', error);
        this.loading = false;
      },
    });
  }

  // goBack() {
  //   this.router.navigate(['/doctors'], {
  //     state: { selectedId: this.idDetails },
  //   });

  //   //    this.router.navigate(['/doctor-details', doctor.id], {
  //   //   state: { selectedId: doctor.id },
  //   // });

  // }
  goBack() {
    // debugger
    this.router.navigate([this.backingUrl || '/doctors'], {
      state: {
        selectedId: this.idDetails,
        page: this.currentPage, // 👈 مهم
      },
    });
  }
}
