import { Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Common } from '../constants/app.const';
import { FormGroup } from '@angular/forms';

export interface ApiMessage {
  field: string | null;
  code: string;
  params?: Record<string, unknown>;
}

export interface ApiMessages {
  generalMessage: string;
  fieldMessages: Record<string, string>;
}

@Injectable({ providedIn: 'root' })
export class MessageTranslateService {
  constructor(private readonly translate: TranslateService) {}

  handleErrors(messages: ApiMessage[], form?: FormGroup, fallbackKey?: string): ApiMessages {
    const result: ApiMessages = {
      generalMessage: Common.EMPTY_SRING,
      fieldMessages: {}
    };

    messages.forEach(message => {
      const translated = this.translate.instant(message.code, message.params ?? {});
      if (message.field) {
        result.fieldMessages[message.field] = translated;
        if (form?.get(message.field)) {
          form?.get(message.field)?.setErrors({ serverMessage: translated });
        }
      } else {
        result.generalMessage = translated;
      }
    });

    if (!result.generalMessage && fallbackKey) {
      result.generalMessage = this.translate.instant(fallbackKey);
    }

    return result;
  }
}
