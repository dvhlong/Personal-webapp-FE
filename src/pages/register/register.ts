import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Common, ROUTES, I18N } from '../../constants/app.const';
import { AuthService } from '../../services/auth';
import { MatDialog } from '@angular/material/dialog';
import { OtpDialogComponent } from '../../components/otp-dialog/otp-dialog';
import { MessageTranslateService } from '../../services/message';
import { BaseComponent } from '../../components/base/base';
import { ToastrService } from 'ngx-toastr';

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

  constructor(
    private readonly fb: FormBuilder,
    private readonly router: Router,
    private readonly auth: AuthService,
    private readonly dialog: MatDialog,
    private readonly toastr: ToastrService,
    translate: TranslateService,
    messageService: MessageTranslateService
  ) {
    super(
      translate,
      messageService
    );
    this.form = this.fb.group({
      name: [Common.INPUT_DEFAULT_VALUE_EMPTY, Validators.required],
      email: [Common.INPUT_DEFAULT_VALUE_EMPTY, [Validators.required, Validators.email]],
      password: [Common.INPUT_DEFAULT_VALUE_EMPTY, [Validators.required, Validators.minLength(8)]],
      confirmPassword: [Common.INPUT_DEFAULT_VALUE_EMPTY, Validators.required]
    }, { validators: passwordMatchValidator });
  }

  onRegister() {
    if (this.form.valid) {
      this.errorMessageCode = Common.EMPTY_SRING;
      this.auth.register(
        this.form.value.name,
        this.form.value.email,
        this.form.value.password
      ).subscribe({
        next: () => {
          const dialogRef = this.dialog.open(OtpDialogComponent, {
            width: '400px',
            disableClose: true,
            data: { email: this.form.value.email }
          });
          dialogRef.afterClosed().subscribe(success => {
            if (success) {
              this.toastr.success(
                this.translate.instant(I18N.REGISTER.SUCESSS_MESSAGE),
                this.translate.instant(I18N.REGISTER.SUCCESS_TITLE)
              );
              this.router.navigate([ROUTES.LOGIN]);
            }
          });
        },
        error: (err) => {
          this.handleApiError(err, I18N.MESSAGE.ERROR.REGISTER_FAILED);
        }
      });
    }
  }

  navigateToLogin() {
    this.router.navigate([ROUTES.LOGIN]);
  }
}

function passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
  const password = control.get('password')?.value;
  const confirmPassword = control.get('confirmPassword')?.value;
  if (password !== confirmPassword) {
    control.get('confirmPassword')?.setErrors({ passwordMismatch: true });
    return { passwordMismatch: true };
  }

  control.get('confirmPassword')?.setErrors(null);
  return null;
}
