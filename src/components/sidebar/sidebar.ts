import { Component, computed } from "@angular/core";
import { MatButtonModule } from "@angular/material/button";
import { MatIconModule } from "@angular/material/icon";
import { MatSelectModule } from "@angular/material/select";
import { MatToolbarModule } from "@angular/material/toolbar";
import { TranslateModule } from "@ngx-translate/core";
import { ThemeService } from "../../services/theme";
import { LanguageService } from "../../services/language";
import { AuthService } from "../../services/auth";
import { MatListModule } from "@angular/material/list";
import { MatExpansionModule } from "@angular/material/expansion";
import { RouterLink, RouterLinkActive } from "@angular/router";
import { MENU, MenuItem } from "../../constants/app.const";

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.scss',
  standalone: true,
  imports: [
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    MatListModule,
    MatExpansionModule,
    RouterLink,
    RouterLinkActive,
    TranslateModule
  ]
})
export class SideBarComponent {
  constructor(
    public theme: ThemeService,
    public lang: LanguageService,
    public auth: AuthService
  ) {}

  visibleMenu = computed(() => {
    return MENU
      .map(group => ({
        ...group,
        children: group.children?.filter(item => this.canView(item)),
      }))
      .filter(group => group.children?.length);
  });

  private canView(item: MenuItem): boolean {
    const info = this.auth.loginInfo();
    if (!info) return false;
    return !item.role || info.roles?.includes(item.role);
  }
}
