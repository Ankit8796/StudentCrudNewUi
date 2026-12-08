import { Component, OnInit } from '@angular/core';
import { ICourse, IFilterStudent, IreturnMessage, Istudent } from '../../interface/istudent';
import { Studentservice } from '../../service/studentservice';
import { CommonModule } from '@angular/common';
import { Gender } from '../../enums/gender';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';

declare var bootstrap: any

@Component({
  selector: 'app-student',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './student.html',
  styleUrl: './student.css',
})
export class Student implements OnInit {
  studentForm!: FormGroup
  step1Form!: FormGroup;
  step2Form!: FormGroup;
  step3Form!: FormGroup;
  currentStep: number = 1;
  studentList: Istudent[] = [];
  courseList: ICourse[] = [];
  selectedCourseIds: number[] = [];
  studentCourses: ICourse[] = [];
  genderEnum = Gender
  isEdit: boolean = false;
  currentPage: number = 1;
  totalPages: number = 0;
  totalRecords: number = 0;
  pageSize: number = 0;
  genders = [
    { id: Gender.Male, name: 'Male' },
    { id: Gender.Female, name: 'Female' },
    { id: Gender.Other, name: 'Other' }
  ];


  constructor(private studentService: Studentservice, private formBuilder: FormBuilder, private toastr: ToastrService) { }

  ngOnInit(): void {
    this.buildStudentForm();
    this.getAllStudents();
    this.getCourses();
  }

  buildStudentForm() {

    // Step 1: Basic Details
    this.step1Form = this.formBuilder.group({
      studentId: [0],
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      gender: [Gender.Male, Validators.required],
      dateOfBirth: ['', Validators.required]
    });

    // Step 2: Contact Details
    this.step2Form = this.formBuilder.group({
      email: ['', [Validators.required, Validators.email]],
      phoneNumber: ['', [
        Validators.required,
        Validators.pattern(/^[0-9]{10,15}$/)
      ]]
    });

    // Step 3: Course Details
    this.step3Form = this.formBuilder.group({
      courseIds: [[]]
    });

    // Main Form
    this.studentForm = this.formBuilder.group({
      step1: this.step1Form,
      step2: this.step2Form,
      step3: this.step3Form
    });
  }

  getCourses() {
    this.studentService.getAllCourse().subscribe({
      next: (courses) => {
        this.courseList = courses;
        console.log('Courses:', courses);
      }
    });
  }

  getAllStudents() {
    const studentFilter: IFilterStudent = {
      pageNumber: this.currentPage
    };

    this.studentService.getAllStudents(studentFilter).subscribe((students: any) => {
      this.studentList = students.data;
      this.totalRecords = students.totalRecords;
      this.totalPages = students.totalPages;
      this.pageSize = students.pageSize;
    });
  }
  generatePageNumber() {
    return Array(this.totalPages).fill(0).map((x, i) => i + 1)
  }

  onCourseChange(event: any, courseId: number) {

    if (event.target.checked) {
      this.selectedCourseIds.push(courseId);
    }
    else {
      this.selectedCourseIds =
        this.selectedCourseIds.filter(id => id !== courseId);
    }
    this.studentForm.patchValue({
      courseIds: this.selectedCourseIds
    });

  }

  onPageChange(pageNumber: number) {

    this.currentPage = pageNumber
    this.getAllStudents();
  }


  openAddModal(): void {

    this.isEdit = false;
    this.currentStep = 1;
    this.selectedCourseIds = [];

    // Step 1 reset
    this.step1Form.reset({
      studentId: 0,
      firstName: '',
      lastName: '',
      gender: Gender.Male,
      dateOfBirth: ''
    });

    // Step 2 reset
    this.step2Form.reset({
      email: '',
      phoneNumber: ''
    });

    // Step 3 reset
    this.step3Form.reset({
      courseIds: []
    });

    this.openModal();
  }


  OnSubmit() {

    if (this.studentForm.invalid) {
      this.studentForm.markAllAsTouched();
      return;
    }

    if (this.isEdit) {
      this.updateStudent();
    }
    else {
      this.studentService.createStudent(this.studentForm.value).subscribe({
        next: (result: IreturnMessage) => {

          if (result.success) {
            console.log(this.studentForm.value);
            this.closeModel();
            this.studentForm.reset();
            this.getAllStudents();
            this.toastr.success('Student added successfully!', 'Success');
          }

        },
        error: (err: any) => {
          console.log(err);
        }
      });
    }
  }



  editStudent(student: Istudent) {
    debugger
    this.isEdit = true;
    const formattedDate = student.dateOfBirth
      ? student.dateOfBirth.split('T')[0]
      : '';
    this.selectedCourseIds = student.courseIds;
    this.studentForm.patchValue({
      studentId: student.studentId,
      firstName: student.firstName,
      lastName: student.lastName,
      email: student.email,
      phoneNumber: student.phoneNumber,
      gender: student.gender,
      dateOfBirth: formattedDate,
      courseIds: this.selectedCourseIds
    })
    this.openModal();
  }

  updateStudent() {
    this.studentService.updateStudent(this.studentForm.value).subscribe({
      next: (result: IreturnMessage) => {
        this.toastr.success('Student Updated!', 'Success');

        this.selectedCourseIds = [];

        this.studentForm.reset({
          studentId: 0,
          firstName: '',
          lastName: '',
          email: '',
          phoneNumber: '',
          gender: Gender.Male,
          dateOfBirth: '',
          courseIds: []
        });

        this.closeModel();
        this.isEdit = false;
        this.getAllStudents();
      },
      error: (err: any) => {
        console.log(err);
      }
    });
  }

  nextStep() {
    if (this.currentStep === 1 && this.step1Form.invalid) {
      this.step1Form.markAllAsTouched();
      return;
    }

    if (this.currentStep === 2 && this.step2Form.invalid) {
      this.step2Form.markAllAsTouched();
      return;
    }

    if (this.currentStep < 3) {
      this.currentStep++;
    }
  }

  previousStep() {
    if (this.currentStep > 1) {
      this.currentStep--;
    }
  }

  deleteStudent(studentId: number): void {

    if (!confirm('Are you sure you want to delete this student?')) {
      return;
    }

    this.studentService.deleteStudent(studentId).subscribe({
      next: () => {
        // alert('Student deleted successfully.');
        this.toastr.success('Student deleted successfully!', 'Success');
        this.getAllStudents();
      },
      error: (err) => {
        console.error(err);
        this.toastr.error('Unable to delete student.', 'Error');
      }
    });
  }

  viewCourses(studentId: number) {

    this.studentService.getStudentCourses(studentId).subscribe({
      next: (courses) => {
        this.studentCourses = courses;
        this.openCourseModal();
      },
      error: (err) => {
        console.log(err);
      }
    });
  }

  openCourseModal() {
    const modalElement = document.getElementById('courseModal');

    if (modalElement) {
      const modal = new bootstrap.Modal(modalElement);
      modal.show();
    }
  }



  openModal() {
    const modalElement = document.getElementById('exampleModal');
    if (modalElement) {
      const modal = new bootstrap.Modal(modalElement);
      modal.show();
    }

  }
  closeModel() {
    const modalElement = document.getElementById('exampleModal');
    if (modalElement) {
      const modal = bootstrap.Modal.getInstance(modalElement);
      modal?.hide();
    }
  }



}
