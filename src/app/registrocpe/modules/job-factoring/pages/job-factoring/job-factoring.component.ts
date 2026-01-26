import {
    Component,
    OnInit
} from '@angular/core';
import {
    JobFactoringService
} from "@root/registrocpe/modules/job-factoring/services/job-factoring.service";

@Component({
    selector: 'app-job-factoring',
    templateUrl: './job-factoring.component.html',
    styleUrl: './job-factoring.component.scss',
})
export class JobFactoringComponent implements OnInit {

    data: any[] = [];

    constructor(private jobService: JobFactoringService) {
    }

    ngOnInit() {
        this.jobService.cargarJobs().subscribe(value => {
            this.data=value.data
        })
    }

    changeStatus(item: any) {

    }

    ejecutarManual(item: any) {

    }
}
