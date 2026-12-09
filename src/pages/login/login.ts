import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { TranslateModule } from '@ngx-translate/core';
import { AuthService } from '../../services/auth';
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
  validateOrder = {
    email: [this.VALIDATORS.REQUIRED, this.VALIDATORS.EMAIL, this.VALIDATORS.FROM_SERVER],
    password: [this.VALIDATORS.REQUIRED, this.VALIDATORS.MIN_LENGTH, this.VALIDATORS.FROM_SERVER]
  }

  constructor(
    private readonly fb: FormBuilder,
    private readonly router: Router,
    private readonly auth: AuthService
  ) {
    super();
    this.form = this.fb.group({
      email: [this.COMMON.INPUT_DEFAULT_VALUE_EMPTY, [Validators.required, Validators.email]],
      password: [this.COMMON.INPUT_DEFAULT_VALUE_EMPTY, [Validators.required, Validators.minLength(8)]]
    });
  }

  onLogin() {
    if (this.form.valid) {
      this.errorMessageCode = this.COMMON.EMPTY_STRING;
      this.auth.login(this.form.value.email, this.form.value.password).subscribe({
        next: () => this.router.navigate([this.ROUTES.HOME]),
        error: (err) => {
          this.handleApiError(err, this.I18N.MESSAGE.ERROR.LOGIN_FAILED);
        }
      });
    }
  }

  navigateToRegister() {
    void this.router.navigate([this.ROUTES.REGISTER]);
  }

  navigateToForgotPass() {
    void this.router.navigate([this.ROUTES.FORGOT_PASSWORD]);
  }
}
