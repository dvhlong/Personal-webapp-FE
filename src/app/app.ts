import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { HeaderComponent } from '../components/header/header';
import { FooterComponent } from '../components/footer/footer';
import { LoadingService } from '../services/loading';
import { SideBarComponent } from '../components/sidebar/sidebar';
import { AuthService } from '../services/auth';
import { SideBarService } from '../services/sidebar';
import { MatSidenavModule } from '@angular/material/sidenav';

@Component({
  selector: 'app-root',
  imports: [
    RouterOutlet,
    HeaderComponent,
    FooterComponent,
    MatProgressBarModule,
    MatSidenavModule,
    SideBarComponent,
],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  loading = inject(LoadingService);
  auth = inject(AuthService);
  sideBar = inject(SideBarService)
}
