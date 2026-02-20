import {
  ApplicationConfig,
  importProvidersFrom, isDevMode
} from '@angular/core';
import { provideRouter } from '@angular/router';
import { es_ES, provideNzI18n } from 'ng-zorro-antd/i18n';
import { routes } from './app.routes';
import {
  BrowserAnimationsModule
} from "@angular/platform-browser/animations";
import {
  HTTP_INTERCEPTORS,
  provideHttpClient, withInterceptorsFromDi
} from "@angular/common/http";
import { AuthInterceptor } from "@root/main/core/interceptors/auth.interceptor";
import { provideServiceWorker } from '@angular/service-worker';
import {
  provideCharts,
  withDefaultRegisterables
} from "ng2-charts";

export const appConfig: ApplicationConfig = {
  providers: [provideRouter(routes), importProvidersFrom([BrowserAnimationsModule]), provideNzI18n(es_ES), provideHttpClient(withInterceptorsFromDi()), {
    provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true
  }, provideServiceWorker('ngsw-worker.js', {
    enabled: !isDevMode(),
    registrationStrategy: 'registerWhenStable:30000'
  }), provideCharts(withDefaultRegisterables())]
};
