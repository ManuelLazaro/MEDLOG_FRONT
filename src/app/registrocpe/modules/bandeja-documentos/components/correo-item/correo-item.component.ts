import {
  Component,
  Input,
  signal,
  ViewEncapsulation,
  WritableSignal
} from '@angular/core';
import {
  CustomDatetimeFormatPipe
} from "@root/registrocpe/shared/pipes/custom-datetime-format.pipe";

@Component({
  selector: 'app-correo-item',
  standalone: true,
  imports: [
    CustomDatetimeFormatPipe
  ],
  templateUrl: './correo-item.component.html',
  styleUrl: './correo-item.component.scss',
  encapsulation: ViewEncapsulation.None
})
export class CorreoItemComponent {

  @Input() trigger: WritableSignal<number> = signal(0);

  @Input() data!:any;
}
