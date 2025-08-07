import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import {TexteListComponent} from "./components/texte-list/texte-list";

@Component({
  selector: 'app-root',
  imports: [ TexteListComponent],
  templateUrl: './app.html',
  standalone: true,
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('search');
}
