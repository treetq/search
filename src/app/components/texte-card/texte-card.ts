import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Texte } from '../../models/texte';
import { TexteService } from '../../services/texte';

@Component({
  selector: 'app-texte-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="texte-card"
         [class.expanded]="isExpanded"
         (click)="toggleExpanded()">

      <!-- Main Content -->
      <div class="card-header">
        <div class="flex justify-between items-start mb-3">
          <div class="text-sm text-gray-500">
            ID: {{ texte.id }}
          </div>
          <div class="flex gap-2">
            <span *ngIf="texte.nature"
                  class="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-800">
              {{ texte.nature.fLibelle || texte.nature.aLibelle }}
            </span>
            <button *ngIf="hasChildren"
                    class="text-indigo-600 hover:text-indigo-800 transition-colors"
                    (click)="$event.stopPropagation(); loadChildren()">
              <svg class="w-4 h-4 transition-transform"
                   [class.rotate-90]="isExpanded"
                   fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 111.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"/>
              </svg>
            </button>
          </div>
        </div>

        <h3 class="text-lg font-semibold text-gray-900 mb-2">
          {{ getTitle() }}
        </h3>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
          <div *ngIf="texte.fPublication" class="text-sm">
            <span class="font-medium text-gray-600">Publication:</span>
            <span class="ml-2">{{ texte.fPublication }}</span>
          </div>

          <div *ngIf="texte.refer" class="text-sm">
            <span class="font-medium text-gray-600">Référence:</span>
            <span class="ml-2">{{ texte.refer }}</span>
          </div>
        </div>

        <div *ngIf="texte.ministere" class="text-sm text-gray-600 mb-2">
          <span class="font-medium">Ministère:</span>
          <span class="ml-2">{{ texte.ministere.fLibelle || texte.ministere.aLibelle }}</span>
        </div>
      </div>

      <!-- Expanded Content -->
      <div class="expanded-content" *ngIf="isExpanded">
        <div class="border-t pt-4 mt-4">

          <!-- Arabic and French Summaries -->
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4"
               *ngIf="texte.sommaireAr?.som || texte.sommaireFr?.som">
            <div *ngIf="texte.sommaireAr?.som" class="bg-gray-50 p-3 rounded">
              <h4 class="font-medium text-gray-700 mb-2">الملخص العربي</h4>
              <p class="text-right text-sm">{{ texte.sommaireAr?.som }}</p>
            </div>

            <div *ngIf="texte.sommaireFr?.som" class="bg-gray-50 p-3 rounded">
              <h4 class="font-medium text-gray-700 mb-2">Résumé Français</h4>
              <p class="text-sm">{{ texte.sommaireFr?.som }}</p>
            </div>
          </div>

          <!-- Additional Details -->
          <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4 text-sm">
            <div *ngIf="texte.aPage">
              <span class="font-medium text-gray-600">Page AR:</span>
              <div>{{ texte.aPage }}</div>
            </div>
            <div *ngIf="texte.fPage">
              <span class="font-medium text-gray-600">Page FR:</span>
              <div>{{ texte.fPage }}</div>
            </div>
            <div *ngIf="texte.journal">
              <span class="font-medium text-gray-600">Journal:</span>
              <div>{{ texte.journal }}</div>
            </div>
            <div *ngIf="texte.ttype">
              <span class="font-medium text-gray-600">Type:</span>
              <div>{{ texte.ttype }}</div>
            </div>
          </div>

          <!-- Children Loading -->
          <div *ngIf="loadingChildren" class="flex justify-center py-4">
            <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
          </div>

          <!-- Child Textes -->
          <div *ngIf="linkedTextes && linkedTextes.length > 0"
               class="border-l-4 border-indigo-200 pl-4 ml-2">
            <h4 class="font-medium text-gray-700 mb-3">Textes liés ({{ linkedTextes.length }})</h4>
            <div class="space-y-3">
              <app-texte-card
                *ngFor="let child of linkedTextes"
                [texte]="child"
                [level]="level + 1"
                class="ml-4">
              </app-texte-card>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .texte-card {
      @apply bg-white rounded-lg shadow-md border border-gray-200 p-6 cursor-pointer transition-all duration-300 hover:shadow-lg;
    }

    .texte-card.expanded {
      @apply shadow-xl;
    }

    .expanded-content {
      animation: slideDown 0.3s ease-out;
    }

    @keyframes slideDown {
      from {
        opacity: 0;
        max-height: 0;
      }
      to {
        opacity: 1;
        max-height: 1000px;
      }
    }

    .card-header {
      transition: all 0.2s ease;
    }
  `]
})
export class TexteCard implements OnInit {
  @Input() texte!: Texte;
  @Input() level: number = 0;
  @Input() hasChildren: boolean = false;
  @Output() expand = new EventEmitter<Texte>();

  isExpanded = false;
  linkedTextes: Texte[] = [];
  loadingChildren = false;

  constructor(private texteService: TexteService) {}

  ngOnInit() {
    // Check if this texte might have children based on your business logic
    this.hasChildren = !!this.texte.id;
  }

  toggleExpanded() {
    this.isExpanded = !this.isExpanded;

    if (this.isExpanded && this.linkedTextes.length === 0) {
      this.loadChildren();
    }

    this.expand.emit(this.texte);
  }

  loadChildren() {
    if (this.loadingChildren || this.linkedTextes.length > 0) return;

    this.loadingChildren = true;

    this.texteService.getLinkedTextes(this.texte.id).subscribe({
      next: (children: Texte[]) => {
        this.linkedTextes = children;
        this.loadingChildren = false;
      },
      error: (error: any) => {
        console.error('Error loading children:', error);
        this.loadingChildren = false;
      }
    });
  }

  getTitle(): string {
    if (this.texte.sommaireFr?.som) {
      return this.texte.sommaireFr.som.length > 100
        ? this.texte.sommaireFr.som.substring(0, 100) + '...'
        : this.texte.sommaireFr.som;
    }

    if (this.texte.sommaireAr?.som) {
      return this.texte.sommaireAr.som.length > 100
        ? this.texte.sommaireAr.som.substring(0, 100) + '...'
        : this.texte.sommaireAr.som;
    }

    return this.texte.aPublication || this.texte.fPublication || `Texte ${this.texte.id}`;
  }
}
