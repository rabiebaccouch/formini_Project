import { Injectable, signal, effect } from '@angular/core';

export type Theme = 'dark' | 'midnight' | 'aurora' | 'light' | 'blue';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private _theme = signal<Theme>((localStorage.getItem('formini-theme') as Theme) || 'dark');
  theme = this._theme.asReadonly();

  constructor() {
    effect(() => {
      const t = this._theme();
      document.documentElement.classList.remove('theme-dark','theme-midnight','theme-aurora','theme-light','theme-blue');
      document.documentElement.classList.add('theme-' + t);
      localStorage.setItem('formini-theme', t);
    });
    // Apply immediately on load
    document.documentElement.classList.remove('theme-dark','theme-midnight','theme-aurora','theme-light','theme-blue');
    document.documentElement.classList.add('theme-' + this._theme());
  }

  setTheme(t: Theme) { this._theme.set(t); }
}
