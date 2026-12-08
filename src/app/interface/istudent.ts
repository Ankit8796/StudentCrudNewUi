import { Gender } from "../enums/gender";

export interface Istudent {
    studentId: number;
    firstName: string;
    lastName: string;
    email: string;
    phoneNumber: string;
    gender: Gender;
    dateOfBirth: string;
    courseIds: number[];
}
export interface IreturnMessage {
    message?: string,
    success: string
}

export interface IFilterStudent {
    pageNumber?: number;

}

export interface IPagedResult<T> {
  data: T[];
  totalRecords: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
}

export interface ICourse {
    courseId: number;
    courseName: string;
}