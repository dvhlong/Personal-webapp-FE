import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { HeaderComponent } from '../components/header/header';
import { FooterComponent } from '../components/footer/footer';
import { LoadingService } from '../services/loading';

@Component({
  selector: 'app-root',
  imports: [
    RouterOutlet,
    HeaderComponent,
    FooterComponent,
    MatProgressBarModule
  ],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  loading = inject(LoadingService);
}
