// app.component.ts
import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Nav } from './Tests/Components/nav/nav';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, Nav],
  templateUrl: './app.html',  // استخدم templateUrl بدلاً من template
  styleUrl: './app.scss',     // استخدم styleUrl بدلاً من styles
})
export class App {
  title = 'ang20-with-primeng';
}