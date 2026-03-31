import { Component, Signal } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { TranslateModule } from '@ngx-translate/core';
import { I18N } from '../../constants/app.const';
import { AuthService, LoginInfo } from '../../services/auth';

@Component({
  selector: 'app-home',
  templateUrl: './home.html',
  styleUrl: './home.scss',
  standalone: true,
  imports: [MatCardModule, MatButtonModule, MatIconModule, TranslateModule]
})
export class HomeComponent {
  protected readonly I18N = I18N;
  protected readonly loginInfo: Signal<LoginInfo | null>;

  constructor(
    private readonly auth: AuthService,
  ) {
    this.loginInfo = this.auth.loginInfo;
  }

}
