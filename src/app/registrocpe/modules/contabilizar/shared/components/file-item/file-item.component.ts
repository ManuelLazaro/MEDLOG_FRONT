import {
  Component,
  Input
} from '@angular/core';

@Component({
  selector: 'app-file-item',
  standalone: true,
  imports: [],
  templateUrl: './file-item.component.html',
  styleUrl: './file-item.component.scss'
})
export class FileItemComponent {
  @Input()
  tag:string="";
  @Input()
  icon:string="";
  @Input()
  link:string="";

  constructor() { }

  ngOnInit(): void {
  }
}
