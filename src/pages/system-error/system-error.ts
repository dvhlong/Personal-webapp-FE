import { Component } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { TranslateModule } from '@ngx-translate/core';
import { I18N, ROUTES } from '../../constants/app.const';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-system-error',
  templateUrl: './system-error.html',
  styleUrl: './system-error.scss',
  standalone: true,
  imports: [MatCardModule, MatIconModule, MatButtonModule, TranslateModule]
})
export class SystemErrorComponent {
  protected readonly I18N = I18N;

  constructor(private readonly router: Router) {}

  navigateToLogin() {
    void this.router.navigate([ROUTES.LOGIN]);
  }
}
