import {Component} from '@angular/core';
import {AddonService} from "@root/addon/services/addon.service";
import {FormBuilder, FormGroup} from "@angular/forms";

@Component({
  selector: 'app-addon-admin-panel',
  standalone: false,
  templateUrl: './addon-admin-panel.component.html',
  styleUrl: './addon-admin-panel.component.scss'
})
export class AddonAdminPanelComponent {
  addons: any[] = [];
  selectedAddon: any = null;
  editForm: FormGroup;
  loading = false;
  mensaje = '';
  isVisibleModal: boolean = false;


  nuevaVersion: {

    notas: string, comentario: string, rootComponent: string, source: File | null, build: File | null, tipo: string,id:number

  } = {
    build: null, source: null, notas: '', comentario: '', tipo: '', rootComponent: '',id:0

  }


  constructor(private addonService: AddonService, private fb: FormBuilder) {
    this.editForm = this.fb.group({
      descripcion: [''], categoria: [''], autor: [''],

    });
  }

  ngOnInit(): void {
    this.cargarAddons();
  }

  cargarAddons() {
    this.loading = true;
    this.addonService.obtenerAddons().subscribe({
      next: (data) => {
        this.addons = data;
        this.loading = false;
      }, error: () => {
        this.mensaje = '❌ Error al cargar addons';
        this.loading = false;
      }
    });
  }

  seleccionarAddon(addon: any) {
    this.selectedAddon = addon;
    this.editForm.patchValue({
      descripcion: addon.descripcion,
      categoria: addon.categoria,
      autor: addon.autor,
      notas: addon.notas,
      comentario: addon.comentario,

    });
  }

  guardarCambios() {
    if (!this.selectedAddon) return;
    const datosEditados = this.editForm.value;
    this.addonService.editarAddon(this.selectedAddon.id, datosEditados).subscribe({
      next: () => {
        this.mensaje = '✅ Cambios guardados';
        this.cargarAddons();
      }, error: () => {
        this.mensaje = '❌ Error al guardar cambios';
      }
    });
  }

  activarVersion(versionId: number) {
    this.addonService.activarVersion(versionId).subscribe(() => {
      this.cargarAddons();
    });
  }

  desactivarVersion(versionId: number) {
    this.addonService.desactivarVersion(versionId).subscribe(() => {
      this.cargarAddons();
    });
  }

  subirNuevaVersion(tipo: string,id:number) {
    this.isVisibleModal = true;

    this.nuevaVersion = {
      build: null, source: null, notas: '', comentario: '', tipo: tipo, rootComponent: '',id:id

    }
  }
  cerrarModal() {
    this.isVisibleModal=false;
    this.nuevaVersion = {
      build: null, source: null, notas: '', comentario: '', tipo: '', rootComponent: '',id:0

    }
  }

  onFileChange(event: any, field: string) {
    const file = event.target.files[0];
    if (file) {

      if (field === 'source') {
        this.nuevaVersion.source = file;
      }
      if (field === 'build') {
        this.nuevaVersion.build = file;
      }
    }
  }
  saveModal() {

  let formData = new FormData();
    formData.append('notas', this.nuevaVersion.notas);
    formData.append('comentario', this.nuevaVersion.comentario);
    formData.append('rootComponent', this.nuevaVersion.rootComponent);
    formData.append('tipo', this.nuevaVersion.tipo);


    if (this.nuevaVersion.source) {
      formData.append('source', this.nuevaVersion.source);
    }
    if (this.nuevaVersion.build) {
      formData.append('build', this.nuevaVersion.build);
    }

    this.addonService.subirNuevaVersion(formData,this.nuevaVersion.id).subscribe({
      next: () => {
        alert('✅ Nueva versión subida correctamente')
        this.cargarAddons();
        this.isVisibleModal = false;
      }, error: () => {
        alert('❌ Error al subir nueva versión')
      }
    });



  }

  guardar(version:any) {
    console.log(version)
    let formData = new FormData();
    formData.append("rootComponent", version.rootComponent);
    formData.append("notas", version.notas);
    formData.append("comentario", version.comentario);

    this.addonService.guardarVersion(formData,version.id).subscribe(value => {
      alert('✅ Cambios guardados correctamente');
      this.cargarAddons();
    })
  }
}
