import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, BehaviorSubject, debounceTime, distinctUntilChanged } from 'rxjs';
import { Texte, PageResponse, SearchCriteria, ALien, Ministere, Nature } from '../models/texte';

@Injectable({
  providedIn: 'root'
})
export class TexteService {
  private readonly baseUrl = 'http://localhost:8099/api';
  private searchSubject = new BehaviorSubject<SearchCriteria>({});

  constructor(private http: HttpClient) {}

  // Get all textes with pagination
  getAllTextes(page: number = 0, size: number = 20): Observable<PageResponse<Texte>> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());

    return this.http.get<PageResponse<Texte>>(`${this.baseUrl}/textes`, { params });
  }

  // Get single texte by ID
  getTexte(id: number): Observable<Texte> {
    return this.http.get<Texte>(`${this.baseUrl}/texte/${id}`);
  }

  // Search textes with criteria
  searchTextes(criteria: SearchCriteria): Observable<PageResponse<Texte>> {
    let params = new HttpParams();

    if (criteria.aPublication) params = params.set('aPublication', criteria.aPublication);
    if (criteria.somAr) params = params.set('somAr', criteria.somAr);
    if (criteria.somFr) params = params.set('somFr', criteria.somFr);
    if (criteria.ref) params = params.set('ref', criteria.ref);
    if (criteria.natureLibelle) params = params.set('natureLibelle', criteria.natureLibelle.toString());
    if (criteria.natureId) params = params.set('natureId', criteria.natureId.toString());
    if (criteria.ministereId) params = params.set('ministereId', criteria.ministereId.toString());
    if (criteria.minDate) params = params.set('minDate', this.formatDate(criteria.minDate));
    if (criteria.maxDate) params = params.set('maxDate', this.formatDate(criteria.maxDate));

    params = params.set('page', (criteria.page || 0).toString());
    params = params.set('size', (criteria.size || 20).toString());

    return this.http.get<PageResponse<Texte>>(`${this.baseUrl}/search`, { params });
  }

  // Get linked textes
  getLinkedTextes(id: number): Observable<Texte[]> {
    return this.http.get<Texte[]>(`${this.baseUrl}/${id}/linked`);
  }

  // Get liens by old texte ID
  getLiensByOldTexte(idOldTexte: number, page: number = 0, size: number = 20): Observable<PageResponse<ALien>> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());

    return this.http.get<PageResponse<ALien>>(`${this.baseUrl}/lien/oldTexte/${idOldTexte}`, { params });
  }

  // Debounced search observable
  getSearchObservable() {
    return this.searchSubject.pipe(
      debounceTime(300),
      distinctUntilChanged()
    );
  }

  // Update search criteria
  updateSearchCriteria(criteria: SearchCriteria) {
    this.searchSubject.next(criteria);
  }

  private formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}${month}${day}`;
  }
}
