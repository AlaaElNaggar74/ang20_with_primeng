// doctors.component.ts
import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormsModule,
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
} from '@angular/forms';
import { ConfirmationService, MessageService } from 'primeng/api';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { DialogModule } from 'primeng/dialog';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ToastModule } from 'primeng/toast';
import { SelectModule } from 'primeng/select';
import { InputNumberModule } from 'primeng/inputnumber';
import { InputMaskModule } from 'primeng/inputmask';
import { ToolbarModule } from 'primeng/toolbar';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { TextareaModule } from 'primeng/textarea';
import { TooltipModule } from 'primeng/tooltip';
import { DoctorsService, Doctor } from '../../Services/doctors.service';
import { FilterPipe } from '../../Pipe/filter.pipe';
import { from } from 'rxjs';
import { Router } from '@angular/router';
import { DoctorsCacheService } from '../../Services/doctorscache.service';

// لا تستورد TagModule لأنه مختلف في النسخة الجديدة

@Component({
  selector: 'app-doctor-pagination-select',
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    TableModule,
    ButtonModule,
    InputTextModule,
    DialogModule,
    ConfirmDialogModule,
    ToastModule,
    SelectModule,
    InputNumberModule,
    InputMaskModule,
    ToolbarModule,
    IconFieldModule,
    InputIconModule,
    TextareaModule,
    TooltipModule,
    FilterPipe,
    // TagModule - لا تضفه
  ],
  providers: [ConfirmationService, MessageService],
  templateUrl: './doctor-pagination-select.html',
  styleUrl: './doctor-pagination-select.scss',
})
export class DoctorPaginationSelect {
  doctors = signal<Doctor[]>([]);
  loading = signal(false);
  doctorDialog = false;
  deleteDialog = false;
  doctorForm!: FormGroup;
  selectedDoctor: Doctor | null = null;
  searchValue = '';
  genders = [
    { label: 'ذكر', value: 'Male' },
    { label: 'أنثى', value: 'Female' },
  ];
  selectedId = signal<number | null>(null);
  first: number = 0;

  constructor(
    private doctorsService: DoctorsService,
    private _DoctorsCacheService: DoctorsCacheService,
    private fb: FormBuilder,
    private confirmationService: ConfirmationService,
    private messageService: MessageService,
    private router: Router, // إضافة Router
  ) {}

  ngOnInit() {
    this.initForm();
    const state = history.state as {
      selectedId: number;
      page: number;
    };

    this.first = state?.page ?? 0;
    this.selectedId.set(state.selectedId);

    this.loadDoctors();
  }

  initForm() {
    this.doctorForm = this.fb.group({
      name: ['', Validators.required],
      address: ['', Validators.required],
      gender: ['', Validators.required],
      age: [null, [Validators.required, Validators.min(0), Validators.max(150)]],
      title: ['', Validators.required],
      city: ['', Validators.required],
      pincode: [null, [Validators.required, Validators.pattern(/^\d{10}$/)]],
      hospitalization: [''],
      phone: ['', [Validators.required, Validators.pattern(/^(01)[0-9]{9}$/)]],
    });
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
        this.messageService.add({
          severity: 'error',
          summary: 'خطأ',
          detail: 'فشل في تحميل البيانات',
          life: 3000,
        });
        this.loading.set(false);
      },
    });
  }

  openNew() {
    this.selectedDoctor = null;
    this.doctorForm.reset();
    this.doctorDialog = true;
  }

  editDoctor(doctor: Doctor) {
    this.selectedDoctor = doctor;
    this.doctorForm.patchValue(doctor);
    this.doctorDialog = true;
  }

  deleteDoctor(doctor: Doctor) {
    this.selectedDoctor = doctor;
    this.deleteDialog = true;
  }

  confirmDelete() {
    if (this.selectedDoctor) {
      this.doctorsService.deleteDoctor(this.selectedDoctor.id).subscribe({
        next: (success) => {
          if (success) {
            this.messageService.add({
              severity: 'success',
              summary: 'تم الحذف',
              detail: 'تم حذف الطبيب بنجاح',
              life: 3000,
            });
            this.loadDoctors();
          }
          this.deleteDialog = false;
          this.selectedDoctor = null;
        },
        error: (error) => {
          this.messageService.add({
            severity: 'error',
            summary: 'خطأ',
            detail: 'فشل في حذف الطبيب',
            life: 3000,
          });
          this.deleteDialog = false;
        },
      });
    }
  }

  saveDoctor() {
    if (this.doctorForm.invalid) {
      Object.keys(this.doctorForm.controls).forEach((key) => {
        this.doctorForm.get(key)?.markAsTouched();
      });
      return;
    }

    const doctorData = this.doctorForm.value;

    if (this.selectedDoctor) {
      this.doctorsService.updateDoctor(this.selectedDoctor.id, doctorData).subscribe({
        next: (doctor) => {
          this.messageService.add({
            severity: 'success',
            summary: 'تم التحديث',
            detail: 'تم تحديث بيانات الطبيب بنجاح',
            life: 3000,
          });
          this.doctorDialog = false;
          this.loadDoctors();
        },
        error: (error) => {
          this.messageService.add({
            severity: 'error',
            summary: 'خطأ',
            detail: 'فشل في تحديث البيانات',
            life: 3000,
          });
        },
      });
    } else {
      this.doctorsService.addDoctor(doctorData).subscribe({
        next: (doctor) => {
          this.messageService.add({
            severity: 'success',
            summary: 'تم الإضافة',
            detail: 'تم إضافة الطبيب بنجاح',
            life: 3000,
          });
          this.doctorDialog = false;
          this.loadDoctors();
        },
        error: (error) => {
          this.messageService.add({
            severity: 'error',
            summary: 'خطأ',
            detail: 'فشل في إضافة الطبيب',
            life: 3000,
          });
        },
      });
    }
  }

  clearSearch() {
    this.searchValue = '';
  }
  onPageChange(event: any) {
    this.first = event.first;
    console.log('ddddddd', this.first);
  }
  getGenderLabel(gender: string): string {
    return gender === 'Male' ? 'ذكر' : 'أنثى';
  }
  // دالة عرض التفاصيل عند الضغط مرتين
  // viewDetails(doctor: Doctor) {
  //   this.router.navigate(['/doctor-details', doctor.id]);
  // }
  viewDetails(doctor: Doctor) {
    this.router.navigate(['/doctor-details', doctor.id], {
      state: {
        selectedId: doctor.id,
        page: this.first,
        fromUrl: "Doctor-Pagination-Select",
      },
    });
  }
}
