import { Pipe, PipeTransform } from '@angular/core';
import {
    DomSanitizer
} from "@angular/platform-browser";

@Pipe({
    name: 'safeHtmlPipe',
    standalone: true
})
export class SafeHtmlPipe implements PipeTransform {

    constructor(private sanitizer: DomSanitizer) { }
    transform(url:any) {
        return this.sanitizer.bypassSecurityTrustHtml(url);
    }

}
