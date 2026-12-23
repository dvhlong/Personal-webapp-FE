import { Injectable, signal } from "@angular/core";
import { COMMON } from "../constants/app.const";

@Injectable({ providedIn: 'root' })
export class HeaderService {
  screenTitle = signal(COMMON.EMPTY_STRING);
}
