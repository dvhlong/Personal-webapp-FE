import { Component, Signal } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { TranslateModule } from '@ngx-translate/core';
import { AuthService, LoginInfo } from '../../services/auth';
import { FormGroup } from '@angular/forms';
import { BaseComponent } from '../../components/base/base';

@Component({
  selector: 'app-home',
  templateUrl: './home.html',
  styleUrl: './home.scss',
  standalone: true,
  imports: [MatCardModule, MatButtonModule, MatIconModule, TranslateModule]
})
export class HomeComponent extends BaseComponent {
  protected readonly loginInfo: Signal<LoginInfo | null>;
  form!: FormGroup;

  constructor(
    private readonly auth: AuthService,
  ) {
    super();
    this.setScreenTitle(this.I18N.HOME.TITLE);
    this.loginInfo = this.auth.loginInfo;
  }
}
