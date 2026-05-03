import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-ang-home-page',
  imports: [],
  templateUrl: './ang-home-page.html',
  styleUrl: './ang-home-page.scss',
})
export class AngHomePage {
  protected readonly title = signal('ang20_with_primeng');

}
