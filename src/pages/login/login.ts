import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Common, ROUTES, I18N } from '../../constants/app.const';
import { AuthService } from '../../services/auth';
import { MessageTranslateService } from '../../services/message';
import { BaseComponent } from '../../components/base/base';

@Component({
  selector: 'app-login',
  templateUrl: './login.html',
  styleUrl: './login.scss',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    TranslateModule
  ]
})
export class LoginComponent extends BaseComponent{
  form: FormGroup;
  hidePassword = true;

  constructor(
    private readonly fb: FormBuilder,
    private readonly router: Router,
    private readonly auth: AuthService,
    translate: TranslateService,
    messageService: MessageTranslateService
  ) {
    super(
      translate,
      messageService
    );
    this.form = this.fb.group({
      email: [Common.INPUT_DEFAULT_VALUE_EMPTY, [Validators.required, Validators.email]],
      password: [Common.INPUT_DEFAULT_VALUE_EMPTY, Validators.required]
    });
  }

  onLogin() {
    if (this.form.valid) {
      this.errorMessageCode = Common.EMPTY_SRING;
      this.auth.login(this.form.value.email, this.form.value.password).subscribe({
        next: () => void this.router.navigate([ROUTES.HOME]),
        error: (err) => {
          this.handleApiError(err, I18N.MESSAGE.ERROR.LOGIN_FAILED);
        }
      });
    }
  }

  navigateToRegister() {
    this.router.navigate([ROUTES.REGISTER]);
  }

  navigateToForgotPass() {
    this.router.navigate([ROUTES.FORGOT_PASSWORD]);
  }
}
