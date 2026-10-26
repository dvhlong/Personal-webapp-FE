import { Directive } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { Common, I18N } from '../../constants/app.const';
import { ApiMessage, MessageTranslateService } from '../../services/message';

@Directive()
export abstract class BaseComponent {
  abstract form: FormGroup;
  protected readonly I18N = I18N;
  errorMessageCode = Common.EMPTY_SRING;
  errorMessageParams: Record<string, unknown> = {};

  constructor(
    protected readonly translate: TranslateService,
    protected readonly messageService: MessageTranslateService,
  ) {}

  getFieldError(field: string, fieldLabelKey?: string): string {
    const control = this.form?.get(field);
    if (!control?.errors) return Common.EMPTY_SRING;

    const fieldLabel = fieldLabelKey ? this.messageService.translate(fieldLabelKey) : field;

    if (control.hasError('required')) return this.messageService.translate(I18N.MESSAGE.ERROR.REQUIRED, { field: this.messageService.translate(fieldLabel) });
    if (control.hasError('email')) return this.messageService.translate(I18N.MESSAGE.ERROR.EMAIL_INVALID);
    if (control.hasError('passwordMismatch')) return this.messageService.translate(I18N.MESSAGE.ERROR.PASSWORD_MISMATCH);
    if (control.hasError('minlength')) return this.messageService.translate(
      I18N.MESSAGE.ERROR.MIN_LENGTH,
      {
        field: this.messageService.translate(fieldLabel),
        min: control.getError('minlength').requiredLength
      }
    );
    if (control.hasError('serverMessage')) {
      const err = control.getError('serverMessage');
      return this.messageService.translate(err.code, err.params);
    }

    return Common.EMPTY_SRING;
  }

  handleApiError(err: any, fallbackKey: string): void {
    const e = err as { error: ApiMessage[] };
    const result = this.messageService.handleErrors(e.error, this.form, fallbackKey);
    this.errorMessageCode = result.generalMessage;
    this.errorMessageParams = result.generalParams;
    // const result = this.messageService.handleErrors(
    //   err.error,
    //   this.form,
    //   fallbackKey
    // );
    // this.errorMessage = result.generalMessage;
  }
}
