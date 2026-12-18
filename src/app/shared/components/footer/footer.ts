import { Component } from '@angular/core';
import { ContentLink } from '../../directives/content-link';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [ContentLink],
  templateUrl: './footer.html',
  styleUrl: './footer.scss',
})
export class Footer {}
