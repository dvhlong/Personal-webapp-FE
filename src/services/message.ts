import { Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { COMMON, VALIDATORS } from '../constants/app.const';
import { FormGroup } from '@angular/forms';

export interface ApiMessage {
  field: string | null;
  code: string;
  params?: Record<string, unknown>;
}

export interface ApiMessages {
  generalMessage: string;
  generalParams: Record<string, unknown>;
  fieldMessages: Record<string, string>;
  fieldParams: Record<string, Record<string, unknown>>;
}

@Injectable({ providedIn: 'root' })
export class MessageTranslateService {
  constructor(private readonly translateService: TranslateService) {}

  /**
   * Helper function to translate a key with parameters.
   * Returns the translated text or the key itself if no translation is found.
   */
  translate(key: string, params?: Record<string, unknown>): string {
    if (!key) return COMMON.EMPTY_STRING;
    return this.translateService.instant(key, params);
  }

  handleErrors(messages: ApiMessage[], form?: FormGroup, fallbackKey?: string): ApiMessages {
    const result: ApiMessages = {
      generalMessage: COMMON.EMPTY_STRING,
      generalParams: {},
      fieldMessages: {},
      fieldParams: {}
    };

    messages.forEach(message => {
      if (message.field) {
        result.fieldMessages[message.field] = message.code;
        result.fieldParams[message.field] = message.params ?? {};
        form?.get(message.field)?.setErrors({
          [VALIDATORS.FROM_SERVER]: { code: message.code, params: message.params ?? {} }
        });
      } else {
        result.generalMessage = message.code;
        result.generalParams = message.params ?? {};
      }
    });

    if (!result.generalMessage && fallbackKey) {
      result.generalMessage = fallbackKey;
    }

    return result;
  }
}
