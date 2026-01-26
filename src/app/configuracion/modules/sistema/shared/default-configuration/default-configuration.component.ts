import {
  Component,
  Input,
  TemplateRef
} from '@angular/core';
import {
  NgTemplateOutlet,
  registerLocaleData
} from "@angular/common";
import es from '@angular/common/locales/es';
registerLocaleData(es);

@Component({
  selector: 'app-default-configuration',
  standalone: true,
  imports: [
    NgTemplateOutlet
  ],
  templateUrl: './default-configuration.component.html',
  styleUrl: './default-configuration.component.scss'
})
export class DefaultConfigurationComponent {
  @Input()
  body!:TemplateRef<any>;



  @Input()
  showHeader:boolean=true;

  @Input()
  props!:any;

  constructor() { }

  ngOnInit(): void {
  }
}
