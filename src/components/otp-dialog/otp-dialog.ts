import { ChangeDetectorRef, Component, Inject, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { AuthService } from '../../services/auth';
import { MessageTranslateService } from '../../services/message';
import { BaseComponent } from '../base/base';
import { VALIDATORS } from '../../constants/app.const';

export interface OtpDialogData {
  email: string;
}

@Component({
  selector: 'app-otp-dialog',
  templateUrl: './otp-dialog.html',
  styleUrl: './otp-dialog.scss',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    TranslateModule
  ]
})
export class OtpDialogComponent extends BaseComponent implements OnInit, OnDestroy {
  form: FormGroup;
  countdown = 60;
  canResend = false;
  validateOrder = {
    otp: [VALIDATORS.REQUIRED, VALIDATORS.MIN_LENGTH, VALIDATORS.MAX_LENGTH]
  }
  private timer: ReturnType<typeof setInterval> | null = null;

  constructor(
    private readonly fb: FormBuilder,
    private readonly auth: AuthService,
    private readonly dialogRef: MatDialogRef<OtpDialogComponent>,
    private readonly cdr: ChangeDetectorRef,
    translate: TranslateService,
    messageService: MessageTranslateService,
    @Inject(MAT_DIALOG_DATA) public data: OtpDialogData
  ) {
    super();
    this.form = this.fb.group({
      otp: [this.COMMON.INPUT_DEFAULT_VALUE_EMPTY, [Validators.required, Validators.minLength(6), Validators.maxLength(6)]]
    });
  }

  ngOnInit() {
    this.startCountdown();
  }

  ngOnDestroy() {
    if (this.timer) clearInterval(this.timer);
  }

  private startCountdown() {
    this.countdown = 60;
    this.canResend = false;
    this.timer = setInterval(() => {
      this.countdown--;
      this.cdr.detectChanges();
      if (this.countdown === 0) {
        this.canResend = true;
        clearInterval(this.timer!);
        this.cdr.detectChanges();
      }
    }, 1000);
  }

  onVerify() {
    if (this.form.valid) {
      this.errorMessageCode = this.COMMON.EMPTY_STRING;
      this.auth.verifyOtp(this.data.email, this.form.value.otp).subscribe({
        next: () => this.dialogRef.close(true),
        error: (err) => {
          this.handleApiError(err, this.I18N.MESSAGE.ERROR.OTP_INVALID);
          this.cdr.detectChanges();
        }
      });
    }
  }

  onResend() {
    this.auth.resendOtp(this.data.email).subscribe({
      next: () => this.startCountdown(),
      error: (err) => {
        this.handleApiError(err, this.I18N.MESSAGE.ERROR.OTP_RESEND_FAILED);
        this.cdr.detectChanges();
      }
    });
  }
}
