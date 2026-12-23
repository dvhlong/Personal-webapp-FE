import { Injectable, signal } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

export interface LanguageMenu {
  value: string,
  label: string,
  header: string
}

@Injectable({ providedIn: 'root' })
export class LanguageService {
  readonly languages: LanguageMenu[] = [
    { value: 'en', label: 'English', header: 'EN' },
    { value: 'vi', label: 'Tiếng Việt', header: 'VI' }
  ];
  current = signal(localStorage.getItem('language') ?? this.languages[0].value);
  constructor(private readonly translate: TranslateService) {}

  setLanguage(lang: string) {
    this.current.set(lang);
    this.translate.use(lang);
    localStorage.setItem('language', lang);
  }
}
