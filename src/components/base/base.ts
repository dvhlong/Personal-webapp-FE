import { Directive, inject, OnDestroy, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { COMMON, I18N, NOTIFY_STATUS, ROUTES, VALIDATORS } from '../../constants/app.const';
import { ApiMessage, MessageTranslateService } from '../../services/message';
import { ToastrService } from 'ngx-toastr';
import { VALIDATION_ERROR_CONFIG } from '../../services/validator';
import Swal from 'sweetalert2';
import { ThemeService } from '../../services/theme';
import { HeaderService } from '../../services/header';

@Directive()
export abstract class BaseComponent implements OnInit, OnDestroy {
  protected readonly translate = inject(TranslateService);
  protected readonly messageService = inject(MessageTranslateService);
  protected readonly toastr = inject(ToastrService);
  protected readonly I18N = I18N;
  protected readonly NOTIFY_STATUS = NOTIFY_STATUS;
  protected readonly COMMON = COMMON;
  protected readonly ROUTES = ROUTES;
  protected readonly VALIDATORS = VALIDATORS;
  private readonly theme = inject(ThemeService);
  protected readonly header = inject(HeaderService);

  abstract form: FormGroup;
  errorMessageCode = COMMON.EMPTY_STRING;
  errorMessageParams: Record<string, unknown> = {};

  protected fnInit(): void {
    //child class overrides it
  };
  protected fnDestroy(): void {
    //child class overrides it
  };

  ngOnInit(): void {
    this.fnInit();
  }

  ngOnDestroy(): void {
    this.fnDestroy();
  }

  setScreenTitle(screenTitle: string) {
    this.header.screenTitle.set(screenTitle);
  }

  validateField(
    field: string,
    validateOrder: string[],
    fieldLabelKey?: string
  ): string {
    // Get the form control for the specified field
    const control = this.form?.get(field);
    if (!control?.errors) return COMMON.EMPTY_STRING;

    let fieldLabel = fieldLabelKey ? this.messageService.translate(fieldLabelKey) : field;

    const errors = control.errors;
    for (const validateKey of validateOrder) {
      if (!(validateKey in errors)) continue;

      // Get the error configuration for the current validation key by looking it up in the VALIDATION_ERROR_CONFIG object
      const config = VALIDATION_ERROR_CONFIG[validateKey];
      if (!config) continue;

      // Get all the error details for the current validation key from the control's errors object
      const errorValue = errors[validateKey];

      // Create context with errorData copy from errorValue then set the translated field label in the context for use in the paramsBuilder
      const errorData = typeof errorValue === 'object' && errorValue !== null ? errorValue : {};
      const isFromServer = validateKey === VALIDATORS.FROM_SERVER;
      const context = {
        ...errorData,
        fieldLabel:
          isFromServer && errorData.fieldLabelKey
            ? this.messageService.translate(errorData.fieldLabelKey)
            : fieldLabel,
      };

      // Get the error message key for the current validation key. If it's a FROM_SERVER error, we use the code from the errorData (errorValue); otherwise, we use the i18nKey from the config.
      const i18nKey = isFromServer ? errorData.code : config.i18nKey;

      if (!i18nKey) continue;

      // If there's a paramsBuilder function defined in the config, we call it with the context (errorValue) to get the parameters for the translation. Otherwise, we set params to undefined.
      const params = config.paramsBuilder ? config.paramsBuilder(context) : undefined;

      return this.messageService.translate(i18nKey, params);
    }

    return COMMON.EMPTY_STRING;
  }

  handleApiError(err: any, fallbackKey: string): void {
    this.handleAndSetErrorMessage(err, fallbackKey);
    void Swal.fire({
      theme: this.theme.isDark() ? 'dark' : 'light',
      icon: 'error',
      title: this.translate.instant(this.errorMessageCode, this.errorMessageParams),
      showConfirmButton: true
    });
  }

  handleApiErrorWithoutPopup(err: any, fallbackKey: string): void {
    this.handleAndSetErrorMessage(err, fallbackKey);
  }

  private handleAndSetErrorMessage(err: any, fallbackKey: string) {
    const e = err as { error: ApiMessage[]; };
    const result = this.messageService.handleErrors(e.error, this.form, fallbackKey);
    this.errorMessageCode = result.generalMessage;
    this.errorMessageParams = result.generalParams;
  }

  clearErrorMessageCode(): void {
    this.errorMessageCode = COMMON.EMPTY_STRING;
    this.errorMessageParams = {};
  }

  notifyPopup(message: string, status: string): void {
    if (status === NOTIFY_STATUS.SUCCESS) {
      this.toastr.success(this.translate.instant(message));
    } else if (status === NOTIFY_STATUS.ERROR) {
      this.toastr.error(this.translate.instant(message));
    } else if (status === NOTIFY_STATUS.INFO) {
      this.toastr.info(this.translate.instant(message));
    } else if (status === NOTIFY_STATUS.WARNING) {
      this.toastr.warning(this.translate.instant(message));
    }
  }
}
