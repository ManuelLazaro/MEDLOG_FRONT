import {
    Component
} from '@angular/core';
import {
    NzFormatEmitEvent,
    NzTreeNode
} from "ng-zorro-antd/tree";
import {
    Router
} from "@angular/router";
import {
    ConfigurationService
} from "@root/configuracion/modules/sistema/service/configuration.service";
import {
    TableConfigurationDefaultModel,
    TableDefaultModel
} from "@root/configuracion/modules/sistema/models/TableConfigurationDefaultModel";
import {
    EMAIL_CONFIGURACION_TABLE,
    EMPRESAS_CONFIGURACION_TABLE,
    MESSAGE_CONFIGURACION_TABLE,
    PADRONES_CONFIGURACION_TABLE,
    SAP_CONFIGURACION_TABLE
} from "@root/configuracion/modules/sistema/constants/TableDefault";
import {
    ResponseModel
} from "@root/shared/ResponseModel";
import {
    MENU_ITEMS
} from "@root/configuracion/modules/sistema/constants/MenuConfiguration";

@Component({
    selector: 'app-sistema',
    standalone: false,
    templateUrl: './sistema.component.html',
    styleUrl: './sistema.component.scss'
})
export class SistemaComponent {
    keyselected: string = '';
    config: TableDefaultModel[] = [];
    data: any[] = [];

    currentNode: any | null = null;

    nodes: any[] = MENU_ITEMS;
    selected: boolean = false;

    constructor(private router: Router, private service: ConfigurationService) {
    }

    findNode(items: any[], key: string): any | null {
        for (const item of items) {
            if (item.key === key) {
                return item;
            }
            if (item.children) {
                const found = this.findNode(item.children, key);
                if (found) {
                    return found;
                }
            }
        }
        return null;
    }


    activeNode(data: any): void {
        console.log(data)
        if (data.node.children.length > 0) {
            this.data = [];
            this.config = [];
            this.selected = false;
            this.keyselected = '';
            this.currentNode = null;
            return;
        }

        this.data = [];
        this.config = [];
        this.selected = false;
        this.keyselected = '';
        const key = data.node?.key;
        this.currentNode = null;
        switch (key) {
            case "email-configuracion":
                this.config = EMAIL_CONFIGURACION_TABLE;
                break;
            case "empresas-configuracion":
                this.config = EMPRESAS_CONFIGURACION_TABLE;
                break;
            case "sap-configuracion":
                this.config = SAP_CONFIGURACION_TABLE;
                break;
            case "padrones_hidrocarburos":
            case "padrones_venta-interna":
            case "padrones_retencion":
            case "padrones_buen-contribuyente":
                this.config = PADRONES_CONFIGURACION_TABLE;
                break;
            case "message-configuracion":
                this.config = MESSAGE_CONFIGURACION_TABLE;
                break;

            default:
                this.config = [];
                this.keyselected = data.node?.key;
                this.selected = true;
                break;
        }
        this.currentNode = this.findNode(MENU_ITEMS, key);
        if (this.config.length == 0) {
            return;
        }
        this.service.getTableConfiguration(key).subscribe((value1: ResponseModel<any[]>) => {

            if (key == "message-configuracion") {
                this.data = value1.data.map(value => {
                    value.edicion = false;
                    return value;
                })
            } else if (key === "padrones_retencion") {
                this.data = value1.data.filter(value => value.estado === 1 || value.estado === true || value.estado === '1');
            } else {
                this.data = value1.data
            }



            /*this.data=value1.data;*/
            this.selected = true;
            this.keyselected = data.node?.key;
        })
    }

    openFolder(data: NzTreeNode | NzFormatEmitEvent): void {
        // do something if u want
        if (data instanceof NzTreeNode) {
            data.isExpanded = !data.isExpanded;
        } else {
            const node = data.node;
            if (node) {
                node.isExpanded = !node.isExpanded;
            }
        }
    }
}