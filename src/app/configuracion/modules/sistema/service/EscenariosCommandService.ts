import {
    Injectable
} from "@angular/core";
import {
    Config
} from "@root/config";
import {
    HttpClient
} from "@angular/common/http";

@Injectable({
    providedIn: "root"
})
export class EscenariosCommandService {
    private readonly apiUrl: string = Config.API_URL;

    constructor(private httpClient: HttpClient) {
    }
}