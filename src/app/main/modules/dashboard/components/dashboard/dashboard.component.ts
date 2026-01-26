import {Component} from '@angular/core';
import {Module, ModulesService} from "@root/main/modules/dashboard/services/modules.service";
import {UtilService} from "@root/main/core/services/util.service";
import {Router} from "@angular/router";
import {AddonSharedService} from "@root/shared/addon-shared.service";


@Component({
  selector: 'dazzle-dashboard',
  standalone: false,
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent {


  modulos: Module[] = [];

  grupoModulos: any[] = [];

  constructor(private modulesService: ModulesService, private utilService: UtilService, private router: Router,private addonSharedService:AddonSharedService) {


    let modulos = this.utilService.currentUser.permissions.map(value => {
      return {
        id: value
      }
    });

    this.modulesService.getModules(modulos).subscribe(value => {

      const data = value.data.modulos.filter(item=>{

        if(item.attributes.length>0){

          return item.attributes.filter(subitem=>{
            return subitem.name=="sistema"
          }).length==0

        }


        return true;

      })

      if (value.data.default != "") {

        let founded = data.filter(b => b.id == Number(value.data.default))
        if (founded.length > 0) {

          let subSistema = founded[0].attributes.filter(b=>b.name=="sub_sistema");
          let addon = founded[0].attributes.filter(b=>b.name=="addon");
          let component = founded[0].attributes.filter(b=>b.name=="component");
          let path = founded[0].attributes.filter(b=>b.name=="path");
          if(subSistema.length==0){
            this.router.navigate([founded[0].attributes.filter(bc => bc.name == 'path')[0].value]).then(value1 => {

            })
          }else{
            if(addon.length>0 && component.length>0 && path.length>0){
              let addonValue = addon[0].value;
              let componentValue = component[0].value;
              let pathValue = path[0].value;
              this.addonSharedService.setAddon(addonValue == undefined ? "" : addonValue,componentValue == undefined ? "" : componentValue);
              this.router.navigate([pathValue]).then(value => {
                window.scrollTo(0, 0);
              }).catch(err => {
                console.log(err);
              })
            }






          }





        }

      }

      const order = ["Rendición Gasto", "Tipo de Cambio", "Configuración"];
      this.grupoModulos = data.reduce((result: any[], item) => {
        const group = item.groupName;
        const existingGroup = result.find(g => g.group === group);
        if (existingGroup) {
          existingGroup.child.push(item);
        } else {
          result.push({group: group, child: [item]});
        }
        return result;
      }, []).map(value1 => {

        const data = value1.child;
        const retornos = data.map((aa: any) => {
          const nombrecampos = aa.attributes.map((b: any) => b.name)
          const id = aa.id;
          return {
            id: id,
            e: aa.attributes[nombrecampos.indexOf('e')].value,
            icon: aa.attributes[nombrecampos.indexOf('icon')].value,
            bottomText: aa.attributes[nombrecampos.indexOf('bottomText')].value,
            colorIcon: aa.attributes[nombrecampos.indexOf('colorIcon')].value,
            topTitle: aa.attributes[nombrecampos.indexOf('topTitle')].value,
            topSubTitle: aa.attributes[nombrecampos.indexOf('topSubTitle')].value,
            path: aa.attributes[nombrecampos.indexOf('path')].value,
            sub_sistema: aa.attributes[nombrecampos.indexOf('sub_sistema')] == undefined ? false : aa.attributes[nombrecampos.indexOf('sub_sistema')].value,
            oculto: aa.attributes[nombrecampos.indexOf('oculto')] == undefined ? false : aa.attributes[nombrecampos.indexOf('oculto')].value,
            addon: aa.attributes[nombrecampos.indexOf('addon')] == undefined ? "" : aa.attributes[nombrecampos.indexOf('addon')].value,
            component: aa.attributes[nombrecampos.indexOf('component')] == undefined ? "" : aa.attributes[nombrecampos.indexOf('component')].value,
          }
        })
        value1.child = retornos;
        return value1;
      }).sort((a, b) => {
        const indexA = order.indexOf(a.group);
        const indexB = order.indexOf(b.group);

        // Si alguno no está en la lista, lo manda al final
        if (indexA === -1 && indexB === -1) return 0;
        if (indexA === -1) return 1;
        if (indexB === -1) return -1;

        return indexA - indexB;
      });

      //1ro grupo.group   = Rendición Gasto 2do Tipo de Cambio 3ro  Configuración


      console.log("ESTO ES GRUPO MODULOS",this.grupoModulos)


    })


  }

  datosContabilizacionXusuario: any[] = []

}
