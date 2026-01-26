import { Component } from '@angular/core';
import {FormBuilder, FormGroup, ReactiveFormsModule, Validators} from "@angular/forms";

import {NgIf} from "@angular/common";
import {AddonService} from "@root/addon/services/addon.service";

@Component({
  selector: 'app-addon-creator',
  standalone: false,
  templateUrl: './addon-creator.component.html',
  styleUrl: './addon-creator.component.scss',
  providers:[AddonService]
})
export class AddonCreatorComponent {
  form: FormGroup;
  step = 1;
  progress = 0;
  loading = false;
  message = '';

  constructor(private fb: FormBuilder, private addonService: AddonService) {
    this.form = this.fb.group({
      nombre: ['', Validators.required],
      rootComponent: ['', Validators.required],
      version: ['1.0', Validators.required],
      categoria: ['', Validators.required],
      descripcion: ['', Validators.required],
      autor: ['', Validators.required],
      comentario_frontend: [''],
      notas_frontend: [''],
      comentario_backend: [''],
      notas_backend: [''],
      autoDesplegar: [false],
      frontendBuild: [null, Validators.required],
      frontendSource: [null, Validators.required],
      backendSource: [null, Validators.required],
      backendWar: [null, Validators.required]
    });
  }

  nextStep() {
    if (this.step < 3) this.step++;
  }

  prevStep() {
    if (this.step > 1) this.step--;
  }

  onFileChange(event: any, field: string) {
    const file = event.target.files[0];
    if (file) {
      this.form.patchValue({ [field]: file });
    }
  }

  submit() {
    if (this.form.invalid) return;
    this.loading = true;
    this.message = '';
    this.addonService.subirAddon(this.form.value).subscribe({
      next: (event:any) => {
        this.progress = event.progress;
        if (event.done) {
          this.message = event.message;
          this.loading = false;
        }
      },
      error: () => {
        this.message = '❌ Error al subir addon';
        this.loading = false;
      }
    });
  }
}
