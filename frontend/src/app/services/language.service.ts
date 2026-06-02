import { Injectable, inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

@Injectable({
  providedIn: 'root'
})
export class LanguageService {
  private translate = inject(TranslateService);
  private readonly STORAGE_KEY = 'app_language';
  private readonly SUPPORTED_LANGS = ['en', 'ru'];
  private readonly DEFAULT_LANG = 'en';

  init(): void {
    this.translate.addLangs(this.SUPPORTED_LANGS);
    this.translate.setDefaultLang(this.DEFAULT_LANG);
    
    const savedLang = localStorage.getItem(this.STORAGE_KEY);
    if (savedLang && this.SUPPORTED_LANGS.includes(savedLang)) {
      this.translate.use(savedLang);
    } else {
      const browserLang = this.translate.getBrowserLang();
      const langToUse = browserLang && this.SUPPORTED_LANGS.includes(browserLang) 
        ? browserLang 
        : this.DEFAULT_LANG;
      this.translate.use(langToUse);
      localStorage.setItem(this.STORAGE_KEY, langToUse);
    }
  }

  getCurrentLang(): string {
    return this.translate.currentLang || this.DEFAULT_LANG;
  }

  setLanguage(lang: string): void {
    if (this.SUPPORTED_LANGS.includes(lang)) {
      this.translate.use(lang);
      localStorage.setItem(this.STORAGE_KEY, lang);
    }
  }

  getAvailableLanguages(): { code: string; label: string }[] {
    return [
      { code: 'en', label: 'EN' },
      { code: 'ru', label: 'RU' }
    ];
  }
}