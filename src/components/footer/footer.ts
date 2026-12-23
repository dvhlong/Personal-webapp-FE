import { Component } from '@angular/core';
import { MatToolbarModule } from '@angular/material/toolbar';
import { I18N } from '../../constants/app.const';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-footer',
  templateUrl: './footer.html',
  styleUrl: './footer.scss',
  standalone: true,
  imports: [
    MatToolbarModule,
    TranslateModule
  ]
})
export class FooterComponent {
  readonly I18N = I18N
  year = new Date().getFullYear();
}
