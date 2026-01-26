import {
  Component,
  Input
} from '@angular/core';

@Component({
  selector: 'app-badge',
  standalone: true,
  imports: [],
  templateUrl: './badge.component.html',
  styleUrl: './badge.component.scss'
})
export class BadgeComponent {
  @Input()
  props={
    mensaje:"sin mensaje",
    color:"red",
    fontColor:"white",
    subtext:""
  }

  constructor() { }

  ngOnInit(): void {
  }
}
