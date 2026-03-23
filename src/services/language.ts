import { Injectable, signal } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

@Injectable({ providedIn: 'root' })
export class LanguageService {
  readonly languages = [
    { value: 'en', label: 'English' },
    { value: 'vi', label: 'Tiếng Việt' },
    { value: 'ja', label: '日本語' },
  ];
  current = signal(localStorage.getItem('language') ?? this.languages[0].value);
  constructor(private readonly translate: TranslateService) {}

  setLanguage(lang: string) {
    this.current.set(lang);
    this.translate.use(lang);
    localStorage.setItem('language', lang);
  }
}
