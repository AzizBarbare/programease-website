import { inject } from '@angular/core';
import { Routes } from '@angular/router';
import { Locale, type Lang } from './core/locale';
import { Home } from './home';

const page = (path: string, lang: Lang) => ({ path, component: Home, resolve: { content: () => inject(Locale).load(lang) } });

/** Une page prérendue par langue. */
export const routes: Routes = [page('', 'en'), page('fr', 'fr'), page('ar', 'ar'), { path: '**', redirectTo: '' }];
