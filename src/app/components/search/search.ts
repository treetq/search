import { Component, OnInit, OnDestroy } from '@angular/core';
import {CommonModule, NgIf} from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { Subject, takeUntil, debounceTime, distinctUntilChanged } from 'rxjs';
import { TexteService } from '../../services/texte';
import { SearchCriteria } from '../../models/texte';

@Component({
  selector: 'app-search',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, NgIf],
  template: `
    <div class="search-container">
      <!-- Search Mode Toggle -->
      <div class="flex justify-between items-center mb-6">
        <h2 class="text-2xl font-bold text-gray-900">Recherche de Textes</h2>
        <div class="flex bg-gray-100 rounded-lg p-1">
          <button
            (click)="setSearchMode('simple')"
            [class.active]="searchMode === 'simple'"
            class="mode-button">
            Recherche Simple
          </button>
          <button
            (click)="setSearchMode('advanced')"
            [class.active]="searchMode === 'advanced'"
            class="mode-button">
            Recherche Avancée
          </button>
        </div>
      </div>

      <!-- Simple Search -->
      <div *ngIf="searchMode === 'simple'" class="simple-search">
        <div class="relative">
          <input
            type="text"
            [(ngModel)]="simpleQuery"
            (input)="onSimpleSearch($event)"
            placeholder="Rechercher par publication, référence, résumé..."
            class="w-full px-4 py-3 pl-12 text-gray-900 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200">
          <div class="absolute inset-y-0 left-0 pl-3 flex items-center">
            <svg class="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
            </svg>
          </div>
          <div *ngIf="isSearching" class="absolute inset-y-0 right-0 pr-3 flex items-center">
            <div class="animate-spin rounded-full h-4 w-4 border-b-2 border-indigo-600"></div>
          </div>
        </div>
      </div>

      <!-- Advanced Search -->
      <div *ngIf="searchMode === 'advanced'" class="advanced-search">
        <form [formGroup]="advancedForm" class="space-y-6">

          <!-- Text Fields Row -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div class="form-group">
              <label class="form-label">Publication</label>
              <input
                formControlName="aPublication"
                type="text"
                class="form-input"
                placeholder="Rechercher dans les publications">
            </div>

            <div class="form-group">
              <label class="form-label">Référence</label>
              <input
                formControlName="ref"
                type="text"
                class="form-input"
                placeholder="Numéro de référence">
            </div>
          </div>

          <!-- Summaries Row -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div class="form-group">
              <label class="form-label">Résumé Français</label>
              <input
                formControlName="somFr"
                type="text"
                class="form-input"
                placeholder="Rechercher dans le résumé français">
            </div>

            <div class="form-group">
              <label class="form-label">الملخص العربي</label>
              <input
                formControlName="somAr"
                type="text"
                class="form-input text-right"
                placeholder="البحث في الملخص العربي">
            </div>
          </div>

          <!-- Dropdowns Row -->
          <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div class="form-group">
              <label class="form-label">Ministère</label>
              <select formControlName="ministereId" class="form-select">
                <option value="">Tous les ministères</option>
                <option value="1">Ministère de la Justice</option>
                <option value="2">Ministère de l'Intérieur</option>
                <!-- Add more options based on your data -->
              </select>
            </div>

            <div class="form-group">
              <label class="form-label">Nature</label>
              <select formControlName="natureId" class="form-select">
                <option value="">Toutes les natures</option>
                <option value="1">Loi</option>
                <option value="2">Décret</option>
                <option value="3">Arrêté</option>
                <!-- Add more options based on your data -->
              </select>
            </div>

            <div class="form-group">
              <label class="form-label">Nature Libellé</label>
              <input
                formControlName="natureLibelle"
                type="number"
                class="form-input"
                placeholder="ID nature libellé">
            </div>
          </div>

          <!-- Date Range -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div class="form-group">
              <label class="form-label">Date de début</label>
              <input
                formControlName="minDate"
                type="date"
                class="form-input">
            </div>

            <div class="form-group">
              <label class="form-label">Date de fin</label>
              <input
                formControlName="maxDate"
                type="date"
                class="form-input">
            </div>
          </div>

          <!-- Search Actions -->
          <div class="flex gap-4">
            <button
              type="button"
              (click)="performAdvancedSearch()"
              [disabled]="isSearching"
              class="btn-primary hover:bg-indigo-700 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed">
              <span *ngIf="!isSearching">Rechercher</span>
              <span *ngIf="isSearching" class="flex items-center">
                <div class="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Recherche...
              </span>
            </button>

            <button
              type="button"
              (click)="clearSearch()"
              class="btn-secondary">
              Effacer
            </button>
          </div>
        </form>
      </div>

      <!-- Search Results Summary -->
      <div *ngIf="hasSearched" class="results-summary">
        <div class="flex justify-between items-center">
          <span class="text-sm text-gray-600">
            {{ totalResults }} résultat(s) trouvé(s)
            <span *ngIf="searchTime">({{ searchTime }}ms)</span>
          </span>
          <button
            *ngIf="hasActiveFilters"
            (click)="clearAllFilters()"
            class="text-sm text-indigo-600 hover:text-indigo-800 underline">
            Effacer tous les filtres
          </button>
        </div>

        <!-- Active Filters -->
        <div *ngIf="hasActiveFilters" class="active-filters">
          <span class="text-xs text-gray-500 mr-2">Filtres actifs:</span>
          <div class="flex flex-wrap gap-2">
            <span *ngFor="let filter of activeFilters"
                  class="filter-tag"
                  (click)="removeFilter(filter.key)">
              {{ filter.label }}: {{ filter.value }}
              <svg class="w-3 h-3 ml-1" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"/>
              </svg>
            </span>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .search-container {
      @apply bg-white rounded-lg shadow-lg p-6 mb-8;
    }

    .mode-button {
      @apply px-4 py-2 text-sm font-medium text-gray-700 rounded-md transition-all duration-200;
    }

    .mode-button.active {
      @apply bg-white text-indigo-600 shadow-sm;
    }

    .form-group {
      @apply space-y-2;
    }

    .form-label {
      @apply block text-sm font-medium text-gray-700;
    }

    .form-input {
      @apply w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200;
    }

    .form-select {
      @apply w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white transition-all duration-200;
    }

    .btn-primary {
      @apply px-6 py-2 bg-indigo-600 text-white rounded-md transition-all duration-200;
    }

    .btn-secondary {
      @apply px-6 py-2 bg-gray-200 text-gray-900 rounded-md hover:bg-gray-300 focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-all duration-200;
    }

    .results-summary {
      @apply mt-6 p-4 bg-gray-50 rounded-lg border-t-4 border-indigo-500;
    }

    .active-filters {
      @apply mt-3 flex flex-wrap items-center gap-2;
    }

    .filter-tag {
      @apply inline-flex items-center px-3 py-1 text-xs font-medium bg-indigo-100 text-indigo-800 rounded-full cursor-pointer hover:bg-indigo-200 transition-colors duration-200;
    }
  `]
})
export class SearchComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  searchMode: 'simple' | 'advanced' = 'simple';
  simpleQuery = '';
  advancedForm: FormGroup;

  isSearching = false;
  hasSearched = false;
  totalResults = 0;
  searchTime?: number;

  activeFilters: Array<{key: string, label: string, value: string}> = [];

  constructor(
    private fb: FormBuilder,
    private texteService: TexteService
  ) {
    this.advancedForm = this.fb.group({
      aPublication: [''],
      somFr: [''],
      somAr: [''],
      ref: [''],
      natureLibelle: [''],
      natureId: [''],
      ministereId: [''],
      minDate: [''],
      maxDate: ['']
    });
  }

  ngOnInit() {
    // Listen for form changes in advanced mode
    this.advancedForm.valueChanges.pipe(
      debounceTime(500),
      distinctUntilChanged(),
      takeUntil(this.destroy$)
    ).subscribe(() => {
      if (this.searchMode === 'advanced') {
        this.performAdvancedSearch();
      }
    });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  setSearchMode(mode: 'simple' | 'advanced') {
    this.searchMode = mode;
    if (mode === 'simple') {
      this.clearSearch();
    }
  }

  onSimpleSearch(event: any) {
    const query = event.target.value;
    this.simpleQuery = query;

    if (query.trim()) {
      this.isSearching = true;
      const startTime = Date.now();

      // Search in multiple fields for simple search
      const criteria: SearchCriteria = {
        aPublication: query,
        somFr: query,
        ref: query,
        page: 0,
        size: 20
      };

      this.texteService.searchTextes(criteria).subscribe({
        next: (response: { totalElements: number; }) => {
          this.totalResults = response.totalElements;
          this.searchTime = Date.now() - startTime;
          this.hasSearched = true;
          this.isSearching = false;
          this.updateActiveFilters(criteria);
        },
        error: () => {
          this.isSearching = false;
        }
      });
    } else {
      this.clearSearch();
    }
  }

  performAdvancedSearch() {
    const formValue = this.advancedForm.value;
    const criteria: SearchCriteria = {
      ...formValue,
      page: 0,
      size: 20
    };

    // Remove empty values
    Object.keys(criteria).forEach(key => {
      if (criteria[key as keyof SearchCriteria] === '' || criteria[key as keyof SearchCriteria] === null) {
        delete criteria[key as keyof SearchCriteria];
      }
    });

    this.isSearching = true;
    const startTime = Date.now();

    this.texteService.searchTextes(criteria).subscribe({
      next: (response: { totalElements: number; }) => {
        this.totalResults = response.totalElements;
        this.searchTime = Date.now() - startTime;
        this.hasSearched = true;
        this.isSearching = false;
        this.updateActiveFilters(criteria);
      },
      error: () => {
        this.isSearching = false;
      }
    });
  }

  clearSearch() {
    this.simpleQuery = '';
    this.advancedForm.reset();
    this.hasSearched = false;
    this.totalResults = 0;
    this.searchTime = undefined;
    this.activeFilters = [];
    this.isSearching = false;
  }

  clearAllFilters() {
    this.clearSearch();
  }

  removeFilter(key: string) {
    if (this.searchMode === 'simple') {
      this.simpleQuery = '';
    } else {
      this.advancedForm.patchValue({[key]: ''});
    }
    this.performAdvancedSearch();
  }

  get hasActiveFilters(): boolean {
    return this.activeFilters.length > 0;
  }

  private updateActiveFilters(criteria: SearchCriteria) {
    this.activeFilters = [];

    const filterLabels: Record<string, string> = {
      aPublication: 'Publication',
      somFr: 'Résumé FR',
      somAr: 'Résumé AR',
      ref: 'Référence',
      natureLibelle: 'Nature Libellé',
      natureId: 'Nature',
      ministereId: 'Ministère',
      minDate: 'Date début',
      maxDate: 'Date fin'
    };

    Object.entries(criteria).forEach(([key, value]) => {
      if (value && key !== 'page' && key !== 'size') {
        this.activeFilters.push({
          key,
          label: filterLabels[key] || key,
          value: value.toString()
        });
      }
    });
  }
}
