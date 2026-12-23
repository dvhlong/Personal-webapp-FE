import { Component } from '@angular/core';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { TranslateModule } from '@ngx-translate/core';
import { ThemeService } from '../../services/theme';
import { LanguageService } from '../../services/language';
import { AuthService } from '../../services/auth';
import { SideBarService } from '../../services/sidebar';
import { HeaderService } from '../../services/header';
import { I18N, ROUTES } from '../../constants/app.const';
import { Router, RouterLink } from '@angular/router';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatMenuModule } from '@angular/material/menu';

@Component({
  selector: 'app-header',
  templateUrl: './header.html',
  styleUrl: './header.scss',
  standalone: true,
  imports: [
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatSelectModule,
    MatTooltipModule,
    TranslateModule,
    RouterLink
]
})
export class HeaderComponent {
  constructor(
    public theme: ThemeService,
    public lang: LanguageService,
    public auth: AuthService,
    public sideBar: SideBarService,
    public header: HeaderService,
    public router: Router
  ) {}
  readonly ROUTES = ROUTES
  readonly I18N = I18N

  navigateProfile() {
    void this.router.navigate([ROUTES.PROFILE]);
  }

  logout() {
    this.auth.logout();
  }
}
