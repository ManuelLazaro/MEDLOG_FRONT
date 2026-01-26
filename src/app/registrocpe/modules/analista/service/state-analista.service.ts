import {
  Injectable
} from '@angular/core';
import {
  BehaviorSubject,
  Observable
} from "rxjs";
import {
  AnalistaState
} from "@root/registrocpe/modules/analista/models/AnalistaState";

@Injectable({
    providedIn: 'root'
})
export class StateAnalistaService {

    public $state: BehaviorSubject<AnalistaState> = new BehaviorSubject<AnalistaState>({
        comprobante: '',
        ruc: '',
        codcompra: '',

    });
    public analistaStateObservable: Observable<AnalistaState> = this.$state.asObservable();
    constructor() {

    }
}
