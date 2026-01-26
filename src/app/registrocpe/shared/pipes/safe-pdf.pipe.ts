import { Pipe, PipeTransform } from '@angular/core';
import {
  DomSanitizer
} from "@angular/platform-browser";

@Pipe({
  name: 'safePdf',
  standalone: true
})
export class SafePdfPipe implements PipeTransform {

  constructor(private sanitizer: DomSanitizer) { }
  transform(url:any) {
    return this.sanitizer.bypassSecurityTrustResourceUrl(url);
  }

}
