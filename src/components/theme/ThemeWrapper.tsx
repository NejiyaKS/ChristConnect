'use client';

import { useEffect, ReactNode } from 'react';

export type ThemeConfig = {
    preset?: 'neon' | 'professional' | 'minimal' | 'festive' | 'custom';
    primaryColor: string;
    secondaryColor: string;
    backgroundColor: string;
    textColor: string;
    accentColor: string;
    fontFamily: string;
};

// Preset theme configurations
export const THEME_PRESETS: Record<string, ThemeConfig> = {
    neon: {
        preset: 'neon',
        primaryColor: '#00ff88',
        secondaryColor: '#ff00ff',
        backgroundColor: '#0a0a0a',
        textColor: '#ffffff',
        accentColor: '#00d4ff',
        fontFamily: 'Orbitron'
    },
    professional: {
        preset: 'professional',
        primaryColor: '#1e40af',
        secondaryColor: '#f8fafc',
        backgroundColor: '#ffffff',
        textColor: '#1e293b',
        accentColor: '#f59e0b',
        fontFamily: 'Inter'
    },
    minimal: {
        preset: 'minimal',
        primaryColor: '#171717',
        secondaryColor: '#fafafa',
        backgroundColor: '#ffffff',
        textColor: '#171717',
        accentColor: '#737373',
        fontFamily: 'system-ui'
    },
    festive: {
        preset: 'festive',
        primaryColor: '#dc2626',
        secondaryColor: '#fef3c7',
        backgroundColor: '#fffbeb',
        textColor: '#451a03',
        accentColor: '#f59e0b',
        fontFamily: 'Playfair Display'
    }
};

interface ThemeWrapperProps {
    children: ReactNode;
    themeConfig?: ThemeConfig | string;
    className?: string;
}

export function ThemeWrapper({ children, themeConfig, className = '' }: ThemeWrapperProps) {
    useEffect(() => {
        // Parse theme config if it's a string
        let config: ThemeConfig;

        if (typeof themeConfig === 'string') {
            try {
                config = JSON.parse(themeConfig);
            } catch {
                config = THEME_PRESETS.professional;
            }
        } else if (themeConfig) {
            config = themeConfig;
        } else {
            config = THEME_PRESETS.professional;
        }

        // Apply CSS variables to document root
        const root = document.documentElement;

        root.style.setProperty('--theme-primary', config.primaryColor);
        root.style.setProperty('--theme-secondary', config.secondaryColor);
        root.style.setProperty('--theme-background', config.backgroundColor);
        root.style.setProperty('--theme-text', config.textColor);
        root.style.setProperty('--theme-accent', config.accentColor);
        root.style.setProperty('--theme-font', config.fontFamily);

        // Determine if dark mode based on background color luminance
        const isDark = isColorDark(config.backgroundColor);
        root.setAttribute('data-theme', isDark ? 'dark' : 'light');
        root.setAttribute('data-preset', config.preset || 'custom');

        // Load Google Font if needed
        if (config.fontFamily && !['system-ui', 'Inter'].includes(config.fontFamily)) {
            loadGoogleFont(config.fontFamily);
        }

        return () => {
            // Cleanup on unmount (optional - reset to defaults)
        };
    }, [themeConfig]);

    return (
        <div className={`theme-wrapper ${className}`} style={{ fontFamily: 'var(--theme-font)' }}>
            {children}
        </div>
    );
}

// Utility to determine if a color is dark
function isColorDark(hexColor: string): boolean {
    const hex = hexColor.replace('#', '');
    const r = parseInt(hex.substr(0, 2), 16);
    const g = parseInt(hex.substr(2, 2), 16);
    const b = parseInt(hex.substr(4, 2), 16);
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance < 0.5;
}

// Load Google Font dynamically
function loadGoogleFont(fontFamily: string) {
    const fontId = `google-font-${fontFamily.replace(/\s+/g, '-').toLowerCase()}`;
    if (document.getElementById(fontId)) return;

    const link = document.createElement('link');
    link.id = fontId;
    link.rel = 'stylesheet';
    link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(fontFamily)}:wght@400;500;600;700&display=swap`;
    document.head.appendChild(link);
}

// Export a hook for accessing current theme
export function useTheme() {
    return {
        presets: THEME_PRESETS,
        applyTheme: (config: ThemeConfig) => {
            const root = document.documentElement;
            root.style.setProperty('--theme-primary', config.primaryColor);
            root.style.setProperty('--theme-secondary', config.secondaryColor);
            root.style.setProperty('--theme-background', config.backgroundColor);
            root.style.setProperty('--theme-text', config.textColor);
            root.style.setProperty('--theme-accent', config.accentColor);
            root.style.setProperty('--theme-font', config.fontFamily);
        }
    };
}
