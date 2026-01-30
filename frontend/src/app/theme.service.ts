import { Injectable, signal, effect, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Injectable({
    providedIn: 'root'
})
export class ThemeService {
    private platformId = inject(PLATFORM_ID);

    // Signal to track if dark mode is active
    isDarkMode = signal<boolean>(false);

    constructor() {
        if (isPlatformBrowser(this.platformId)) {
            this.initTheme();
        }
    }

    private initTheme() {
        // Check localStorage first
        const savedTheme = localStorage.getItem('theme');

        if (savedTheme) {
            this.setDarkMode(savedTheme === 'dark');
        } else {
            // Fallback to system preference
            const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
            this.setDarkMode(prefersDark);
        }

        // Listen for system changes if no override is set (optional, but good UX)
        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
            if (!localStorage.getItem('theme')) {
                this.setDarkMode(e.matches);
            }
        });
    }

    toggleTheme() {
        this.setDarkMode(!this.isDarkMode());
    }

    private setDarkMode(isDark: boolean) {
        this.isDarkMode.set(isDark);

        if (isPlatformBrowser(this.platformId)) {
            if (isDark) {
                document.body.classList.add('dark-theme');
                localStorage.setItem('theme', 'dark');
            } else {
                document.body.classList.remove('dark-theme');
                localStorage.setItem('theme', 'light');
            }
        }
    }
}
