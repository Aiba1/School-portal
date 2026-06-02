import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { User, UserCreate } from '../models';

@Injectable({
  providedIn: 'root'
})
export class UsersService {
  private readonly API_URL = `${environment.apiUrl}/users`;

  constructor(private http: HttpClient) {}

  getUsers(role?: string): Observable<User[]> {
    let params = new HttpParams();
    if (role) {
      params = params.set('role', role);
    }
    return this.http.get<User[]>(`${this.API_URL}/`, { params });
  }

  getTeachers(): Observable<User[]> {
    return this.getUsers('TEACHER');
  }

  getStudents(): Observable<User[]> {
    return this.getUsers('STUDENT');
  }

  getUser(id: number): Observable<User> {
    return this.http.get<User>(`${this.API_URL}/${id}/`);
  }

  createUser(user: UserCreate): Observable<User> {
    return this.http.post<User>(`${this.API_URL}/`, user);
  }

  updateUser(id: number, user: Partial<UserCreate>): Observable<User> {
    return this.http.patch<User>(`${this.API_URL}/${id}/`, user);
  }

  deleteUser(id: number): Observable<void> {
    return this.http.delete<void>(`${this.API_URL}/${id}/`);
  }

  getCurrentUser(): Observable<User> {
    return this.http.get<User>(`${this.API_URL}/me/`);
  }
}
