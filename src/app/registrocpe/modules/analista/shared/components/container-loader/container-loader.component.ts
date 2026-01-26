import {
  Component,
  OnDestroy,
  OnInit
} from '@angular/core';

@Component({
  selector: 'app-container-loader',
  standalone: true,
  imports: [],
  templateUrl: './container-loader.component.html',
  styleUrl: './container-loader.component.scss'
})
export class ContainerLoaderComponent implements OnInit,OnDestroy{
    ngOnDestroy(): void {

    }
    ngOnInit(): void {

    }

}
