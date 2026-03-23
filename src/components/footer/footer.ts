import { Component } from '@angular/core';
import { MatToolbarModule } from '@angular/material/toolbar';

@Component({
  selector: 'app-footer',
  templateUrl: './footer.html',
  styleUrl: './footer.scss',
  standalone: true,
  imports: [MatToolbarModule]
})
export class FooterComponent {
  year = new Date().getFullYear();
}
