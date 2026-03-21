import { Directive } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { Common, I18N } from '../../constants/app.const';
import { MessageTranslateService } from '../../services/message';

@Directive()
export abstract class BaseComponent {
  abstract form: FormGroup;
  protected readonly I18N = I18N;
  errorMessage = Common.EMPTY_SRING;

  constructor(
    protected readonly translate: TranslateService,
    protected readonly messageService: MessageTranslateService
  ) {}

  getFieldError(field: string): string {
    const control = this.form?.get(field);
    if (!control?.errors) return Common.EMPTY_SRING;

    if (control.hasError('required')) return this.translate.instant(I18N.MESSAGE.ERROR.REQUIRED);
    if (control.hasError('email')) return this.translate.instant(I18N.MESSAGE.ERROR.EMAIL_INVALID);
    if (control.hasError('passwordMismatch')) return this.translate.instant(I18N.MESSAGE.ERROR.PASSWORD_MISMATCH);
    if (control.hasError('minlength')) return this.translate.instant(I18N.MESSAGE.ERROR.MIN_LENGTH,{ min: control.getError('minlength').requiredLength });
    if (control.hasError('serverMessage')) return control.getError('serverMessage');

    return Common.EMPTY_SRING;
  }

  handleApiError(err: any, fallbackKey: string): void {
    const result = this.messageService.handleErrors(
      err.error,
      this.form,
      fallbackKey
    );
    this.errorMessage = result.generalMessage;
  }
}
