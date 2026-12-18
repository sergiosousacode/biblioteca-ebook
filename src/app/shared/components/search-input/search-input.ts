import { Component, ElementRef, input, output, viewChild } from '@angular/core';

@Component({
  selector: 'app-search-input',
  standalone: true,
  templateUrl: './search-input.html',
  styleUrl: './search-input.scss',
})
export class SearchInput {
  private readonly search = viewChild.required<ElementRef<HTMLInputElement>>('search');

  focus(): void {
    this.search().nativeElement.focus();
  }

  readonly value = input('');
  readonly valueChange = output<string>();
}
