import { ApplicationConfig, provideBrowserGlobalErrorListeners, importProvidersFrom, provideAppInitializer, inject } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { TranslateModule, TranslateLoader, TranslateService } from '@ngx-translate/core';
import { TranslateHttpLoader, TRANSLATE_HTTP_LOADER_CONFIG } from '@ngx-translate/http-loader';
import { routes } from './app.routes';
import { loadingInterceptor } from '../services/loading.interceptor';
import { authInterceptor } from '../services/auth.interceptor';
import { firstValueFrom } from 'rxjs';
import { provideToastr } from 'ngx-toastr';
import { OVERLAY_DEFAULT_CONFIG } from '@angular/cdk/overlay';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    {
      provide: TRANSLATE_HTTP_LOADER_CONFIG,
      useValue: { prefix: './assets/i18n/', suffix: '.json' }
    },
    // Fix CDK OVERLAY overlapping SweetAlert 2 popup
    {
      provide: OVERLAY_DEFAULT_CONFIG,
      useValue: {
        usePopover: false
      }
    },
    importProvidersFrom(
      TranslateModule.forRoot({
        loader: {
          provide: TranslateLoader,
          useClass: TranslateHttpLoader
        }
      })
    ),
    provideHttpClient(withInterceptors([
      authInterceptor,
      loadingInterceptor
    ])),
    provideAppInitializer(() => {
      const translate = inject(TranslateService);
      const lang = localStorage.getItem('language') ?? 'en';
      return firstValueFrom(translate.use(lang));
    }),
    provideToastr()
  ],
};

export function initTranslate(translate: TranslateService) {
  return () => firstValueFrom(translate.use('en'));
}
