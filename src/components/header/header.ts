import { Component, inject } from '@angular/core';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { TranslateModule } from '@ngx-translate/core';
import { ThemeService } from '../../services/theme';
import { LanguageService } from '../../services/language';
import { AuthService } from '../../services/auth';
import { SideBarService } from '../../services/sidebar';
import { COMMON } from '../../constants/app.const';
import { HeaderService } from '../../services/header';

@Component({
  selector: 'app-header',
  templateUrl: './header.html',
  styleUrl: './header.scss',
  standalone: true,
  imports: [
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    TranslateModule
  ]
})
export class HeaderComponent {
  constructor(
    public theme: ThemeService,
    public lang: LanguageService,
    public auth: AuthService
  ) {}
  sideBar = inject(SideBarService);
  header = inject(HeaderService);

  logout() {
    this.auth.logout();
  }
}
