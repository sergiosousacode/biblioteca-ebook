import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { ContentLink } from '../../directives/content-link';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [ContentLink, RouterLink, RouterLinkActive],
  templateUrl: './header.html',
  styleUrl: './header.scss',
})
export class Header {}
