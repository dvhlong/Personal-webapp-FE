import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class LoadingService {
  isLoading = signal(false);

  private readonly blockKeyboard = (e: KeyboardEvent) => e.preventDefault();

  show() {
    this.isLoading.set(true);
    document.addEventListener('keydown', this.blockKeyboard, true);
  }

  hide() {
    this.isLoading.set(false);
    document.removeEventListener('keydown', this.blockKeyboard, true);
  }
}
