import { AbstractControl, ValidationErrors } from "@angular/forms";
import { COMMON, PATTERN, I18N, VALIDATORS } from "../constants/app.const";

export function alphaNumeric(control: AbstractControl): ValidationErrors | null {
  const value = control.value;
  if (value === null || value === undefined || value === COMMON.EMPTY_STRING) {
    return null; // Don't validate empty values, use Validators.required for that
  }
  return PATTERN.ALPHANUMERIC.test(value) ? null : { alphaNumeric: true };
}

export function passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
  const password = control.get(VALIDATORS.PASSWORD)?.value;
  const confirmPassword = control.get(VALIDATORS.CONFIRM_PASSWORD)?.value;
  if (password !== confirmPassword) {
    control.get(VALIDATORS.CONFIRM_PASSWORD)?.setErrors({ [VALIDATORS.PASSWORD_MISMATCH]: true });
    return { [VALIDATORS.PASSWORD_MISMATCH]: true };
  }

  // Remove only the passwordMismatch error if it exists and the passwords match
  if (control.get(VALIDATORS.CONFIRM_PASSWORD)?.hasError(VALIDATORS.PASSWORD_MISMATCH)) {
    const errors = control.get(VALIDATORS.CONFIRM_PASSWORD)?.errors;
    if (errors) {
      const { [VALIDATORS.PASSWORD_MISMATCH]: _, ...otherErrors } = errors;
      control.get(VALIDATORS.CONFIRM_PASSWORD)?.setErrors(Object.keys(otherErrors).length ? otherErrors : null);
    }
  }
  return null;
}

type ErrorParamsBuilder = (errorValue: any) => Record<string, unknown> | undefined;

interface ErrorConfig {
  i18nKey: string;
  paramsBuilder?: ErrorParamsBuilder;
}

export const VALIDATION_ERROR_CONFIG: Record<string, ErrorConfig> = {
  required: {
    i18nKey: I18N.MESSAGE.ERROR.REQUIRED,
    paramsBuilder: (errorValue) => ({ field: errorValue?.fieldLabel })
  },
  email: {
    i18nKey: I18N.MESSAGE.ERROR.INVALID,
    paramsBuilder: (errorValue) => ({ field: errorValue?.fieldLabel })
  },
  alphaNumeric: {i18nKey: I18N.MESSAGE.ERROR.ALPHANUMERIC_INVALID},
  passwordMismatch: {i18nKey: I18N.MESSAGE.ERROR.PASSWORD_MISMATCH},
  minlength: {
    i18nKey: I18N.MESSAGE.ERROR.MIN_LENGTH,
    paramsBuilder: (errorValue) => ({
      field: errorValue?.fieldLabel,
      min: errorValue?.requiredLength
    })
  },
  fromServer: {
    i18nKey: COMMON.EMPTY_STRING, // This will be handled separately in the BaseComponent
    paramsBuilder: (errorValue) => ({
      field: errorValue?.fieldLabel,
      ...errorValue?.params
    })
  }
}
