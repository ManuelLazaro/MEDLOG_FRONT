export interface AddonUploadDTO {
  nombre: string;
  categoria: string;
  version: string;
  autoDesplegar: boolean;
  frontendBuildZip: File | null;
  frontendSourceZip: File | null;
  backendWar: File | null;
  backendSourceZip: File | null;
}
