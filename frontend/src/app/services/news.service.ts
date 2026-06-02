import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { NewsPost, NewsCreate } from '../models';

@Injectable({
  providedIn: 'root'
})
export class NewsService {
  private readonly API_URL = `${environment.apiUrl}/news`;

  constructor(private http: HttpClient) {}

  getNews(): Observable<NewsPost[]> {
    return this.http.get<NewsPost[]>(`${this.API_URL}/`);
  }

  getNewsPost(id: number): Observable<NewsPost> {
    return this.http.get<NewsPost>(`${this.API_URL}/${id}/`);
  }

  createNews(news: NewsCreate): Observable<NewsPost> {
    return this.http.post<NewsPost>(`${this.API_URL}/`, news);
  }

  updateNews(id: number, news: Partial<NewsCreate>): Observable<NewsPost> {
    return this.http.patch<NewsPost>(`${this.API_URL}/${id}/`, news);
  }

  deleteNews(id: number): Observable<void> {
    return this.http.delete<void>(`${this.API_URL}/${id}/`);
  }
}
