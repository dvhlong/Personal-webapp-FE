import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule} from '@angular/forms';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { TranslateModule } from '@ngx-translate/core';
import { AuthService } from '../../services/auth';
import { MatDialog } from '@angular/material/dialog';
import { OtpDialogComponent } from '../../components/otp-dialog/otp-dialog';
import { BaseComponent } from '../../components/base/base';
import { alphaNumeric, passwordMatchValidator } from '../../services/validator';

@Component({
  selector: 'app-register',
  templateUrl: './register.html',
  styleUrl: './register.scss',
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
export class RegisterComponent extends BaseComponent {
  form: FormGroup;
  hidePassword = true;
  hideConfirmPassword = true;
  validateOrder = {
    name: [this.VALIDATORS.REQUIRED, this.VALIDATORS.FROM_SERVER],
    email: [this.VALIDATORS.REQUIRED, this.VALIDATORS.EMAIL, this.VALIDATORS.FROM_SERVER],
    username: [this.VALIDATORS.REQUIRED, this.VALIDATORS.ALPHANUMERIC, this.VALIDATORS.FROM_SERVER],
    password: [this.VALIDATORS.REQUIRED, this.VALIDATORS.MIN_LENGTH, this.VALIDATORS.FROM_SERVER],
    confirmPassword: [this.VALIDATORS.REQUIRED, this.VALIDATORS.MIN_LENGTH, this.VALIDATORS.PASSWORD_MISMATCH, this.VALIDATORS.FROM_SERVER]
  }

  constructor(
    private readonly fb: FormBuilder,
    private readonly router: Router,
    private readonly auth: AuthService,
    private readonly dialog: MatDialog
  ) {
    super();
    this.form = this.fb.group({
      name: [this.COMMON.INPUT_DEFAULT_VALUE_EMPTY, [Validators.required]],
      email: [this.COMMON.INPUT_DEFAULT_VALUE_EMPTY, [Validators.required, Validators.email]],
      username: [this.COMMON.INPUT_DEFAULT_VALUE_EMPTY, [Validators.required, alphaNumeric]],
      password: [this.COMMON.INPUT_DEFAULT_VALUE_EMPTY, [Validators.required, Validators.minLength(8)]],
      confirmPassword: [this.COMMON.INPUT_DEFAULT_VALUE_EMPTY, [Validators.required, Validators.minLength(8)]]
    }, { validators: passwordMatchValidator });
  }

  onRegister() {
    if (this.form.valid) {
      this.clearErrorMessageCode();
      this.auth.register(
        this.form.value.name,
        this.form.value.email,
        this.form.value.username,
        this.form.value[this.VALIDATORS.PASSWORD],
        this.form.value[this.VALIDATORS.CONFIRM_PASSWORD]
      ).subscribe({
        next: () => {
          const dialogRef = this.dialog.open(OtpDialogComponent, {
            width: '400px',
            disableClose: true,
            data: { email: this.form.value.email }
          });
          dialogRef.afterClosed().subscribe(async success => {
            if (success) {
              this.notifyPopup(
                this.I18N.MESSAGE.INFO.REGISTER_SUCCESSFUL,
                this.NOTIFY_STATUS.SUCCESS
              );
              await this.router.navigate([this.ROUTES.LOGIN]);
            }
          });
        },
        error: (err) => {
          this.handleApiError(err, this.I18N.MESSAGE.ERROR.REGISTER_FAILED);
        }
      });
    }
  }

  navigateToLogin() {
    void this.router.navigate([this.ROUTES.LOGIN]);
  }
}
