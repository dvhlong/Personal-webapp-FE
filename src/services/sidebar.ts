import { Injectable, signal } from "@angular/core";

@Injectable({ providedIn: 'root' })
export class SideBarService {
  enabled = signal(false);
  toggleMenu() {
    this.enabled.update(v => !v);
  }
}
