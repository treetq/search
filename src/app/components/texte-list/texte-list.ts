import { Component, OnInit, OnDestroy } from '@angular/core';
import {CommonModule, NgIf} from '@angular/common';
import { Subject, takeUntil } from 'rxjs';
import { TexteService } from '../../services/texte';
import { TexteCard } from '../texte-card/texte-card';
import { Texte, PageResponse } from '../../models/texte';
import {SearchComponent} from '../search/search';

@Component({
  selector: 'app-texte-list',
  standalone: true,
  imports: [CommonModule, TexteCard, SearchComponent, NgIf],
  template: `
    <div class="texte-list-container">

      <!-- Search Component -->
      <app-search></app-search>

      <!-- Loading State -->
      <div *ngIf="loading" class="flex justify-center py-12">
        <div class="text-center">
          <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p class="text-gray-600">Chargement des textes...</p>
        </div>
      </div>

      <!-- Empty State -->
      <div *ngIf="!loading && textes.length === 0" class="empty-state">
        <div class="text-center py-12">
          <svg class="mx-auto h-12 w-12 text-gray-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
          </svg>
          <h3 class="text-lg font-medium text-gray-900 mb-2">Aucun texte trouvé</h3>
          <p class="text-gray-600">Essayez de modifier vos critères de recherche.</p>
        </div>
      </div>

      <!-- Results Grid -->
      <div *ngIf="!loading && textes.length > 0" class="results-container">
        <div class="textes-grid">
          <app-texte-card
            *ngFor="let texte of textes; trackBy: trackByTexteId"
            [texte]="texte"
            [hasChildren]="true"
            (expand)="onTexteExpanded($event)"
            class="texte-card-wrapper">
          </app-texte-card>
        </div>

        <!-- Pagination -->
        <div *ngIf="pagination" class="pagination-container">
          <div class="flex items-center justify-between">

            <!-- Results Info -->
            <div class="flex-1 flex justify-between sm:hidden">
              <button
                (click)="previousPage()"
                [disabled]="pagination.first"
                class="pagination-btn-mobile hover:bg-gray-50 disabled:cursor-not-allowed">
                Précédent
              </button>
              <button
                (click)="nextPage()"
                [disabled]="pagination.last"
                class="pagination-btn-mobile hover:bg-gray-50 disabled:cursor-not-allowed">
                Suivant
              </button>
            </div>

            <div class="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
              <div>
                <p class="text-sm text-gray-700">
                  Affichage de
                  <span class="font-medium">{{ getStartIndex() }}</span>
                  à
                  <span class="font-medium">{{ getEndIndex() }}</span>
                  sur
                  <span class="font-medium">{{ pagination.totalElements }}</span>
                  résultats
                </p>
              </div>

              <!-- Desktop Pagination -->
              <div class="pagination-controls">
               <!-- <button
                  (click)="previousPage()"
                  [disabled]="pagination.first"
                  class="pagination-btn">
                  <svg class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fill-rule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z"/>
                  </svg>
                  Précédent
                </button>-->


                <button
                  (click)="previousPage()"
                  [disabled]="pagination.first"
                  class="pagination-btn-mobile hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed">
                  Précédent
                </button>



                <!-- Page Numbers -->
                <div class="page-numbers">
                  <button
                    *ngFor="let page of getPageNumbers()"
                    (click)="goToPage(page)"
                    [class.active]="page === currentPage + 1"
                    class="page-number">
                    {{ page }}
                  </button>
                </div>

                <button
                  (click)="nextPage()"
                  [disabled]="pagination.last"
                  class="pagination-btn-mobile hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed">
                  Suivant
                </button>
                <!--<button
                  (click)="nextPage()"
                  [disabled]="pagination.last"
                  class="pagination-btn">
                  Suivant
                  <svg class="h-5 w-5 ml-2" viewBox="0 0 20 20" fill="currentColor">
                    <path fill-rule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"/>
                  </svg>
                </button>-->
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,

  styles: [`
  .texte-list-container {
    @apply max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8;
  }

  .textes-grid {
    @apply grid gap-6 mb-8;
    grid-template-columns: repeat(auto-fill, minmax(600px, 1fr));
  }

  .texte-card-wrapper {
    @apply transform transition-all duration-200;
  }

  .empty-state {
    @apply bg-white rounded-lg shadow-md;
  }

  .pagination-container {
    @apply bg-white px-4 py-3 border-t border-gray-200 sm:px-6 rounded-lg shadow-md;
  }

  .pagination-btn-mobile {
    @apply relative inline-flex items-center px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md transition-all duration-200;
  }

  .pagination-controls {
    @apply relative z-0 inline-flex rounded-md shadow-sm -space-x-px;
  }

  .pagination-btn {
    @apply relative inline-flex items-center px-4 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 transition-colors duration-200;
  }

  .page-numbers {
    @apply flex;
  }

  .page-number {
    @apply relative inline-flex items-center px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 transition-colors duration-200;
  }

  .page-number.active {
    @apply z-10 bg-indigo-50 border-indigo-500 text-indigo-600;
  }

  @media (max-width: 768px) {
    .textes-grid {
      grid-template-columns: 1fr;
    }
  }
`]

})
export class TexteListComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  textes: Texte[] = [];
  pagination?: PageResponse<Texte>;
  currentPage = 0;
  pageSize = 20;
  loading = false;

  constructor(private texteService: TexteService) {}

  ngOnInit() {
    this.loadTextes();

    // Listen for search results
    this.texteService.getSearchObservable()
      .pipe(takeUntil(this.destroy$))
      .subscribe(criteria => {
        if (Object.keys(criteria).length > 0) {
          this.performSearch(criteria);
        }
      });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadTextes() {
    this.loading = true;

    this.texteService.getAllTextes(this.currentPage, this.pageSize)
      .subscribe({
        next: (response) => {
          this.textes = response.content;
          this.pagination = response;
          this.loading = false;
        },
        error: (error) => {
          console.error('Error loading textes:', error);
          this.loading = false;
        }
      });
  }

  performSearch(criteria: any) {
    this.loading = true;
    this.currentPage = 0;

    this.texteService.searchTextes({...criteria, page: this.currentPage, size: this.pageSize})
      .subscribe({
        next: (response) => {
          this.textes = response.content;
          this.pagination = response;
          this.loading = false;
        },
        error: (error) => {
          console.error('Error searching textes:', error);
          this.loading = false;
        }
      });
  }

  onTexteExpanded(texte: Texte) {
    console.log('Texte expanded:', texte);
  }

  trackByTexteId(index: number, texte: Texte): number {
    return texte.id;
  }

  // Pagination methods
  previousPage() {
    if (!this.pagination?.first) {
      this.currentPage--;
      this.loadTextes();
    }
  }

  nextPage() {
    if (!this.pagination?.last) {
      this.currentPage++;
      this.loadTextes();
    }
  }

  goToPage(page: number) {
    this.currentPage = page - 1;
    this.loadTextes();
  }

  getPageNumbers(): number[] {
    if (!this.pagination) return [];

    const totalPages = this.pagination.totalPages;
    const current = this.currentPage + 1;
    const delta = 2;

    let pages: number[] = [];

    for (let i = Math.max(1, current - delta); i <= Math.min(totalPages, current + delta); i++) {
      pages.push(i);
    }

    return pages;
  }

  getStartIndex(): number {
    if (!this.pagination) return 0;
    return this.currentPage * this.pageSize + 1;
  }

  getEndIndex(): number {
    if (!this.pagination) return 0;
    return Math.min((this.currentPage + 1) * this.pageSize, this.pagination.totalElements);
  }
}
