import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import brand from './brand.config.json';

function brandHtmlPlugin(siteUrl: string): Plugin {
  const normalizedUrl = siteUrl.replace(/\/+$/, '');

  return {
    name: 'brand-html-inject',
    transformIndexHtml(html) {
      return html
        .replaceAll('__SITE_URL__', normalizedUrl)
        .replaceAll('__SITE_NAME__', brand.siteName)
        .replaceAll('__SITE_DESCRIPTION__', brand.siteDescription)
        .replaceAll('__MODULE_NAME__', brand.moduleName)
        .replaceAll('__MODULE_TAGLINE__', brand.moduleTagline)
        .replaceAll('__THEME_COLOR_LIGHT__', brand.themeColorLight)
        .replaceAll('__THEME_COLOR_DARK__', brand.themeColorDark)
        .replaceAll('__OG_IMAGE__', `${normalizedUrl}${brand.logos.ogImage}`)
        .replaceAll('__TWITTER_IMAGE__', `${normalizedUrl}${brand.logos.twitterImage}`);
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const siteUrl = env.SITE_URL || brand.defaultSiteUrl;

  return {
    plugins: [react(), brandHtmlPlugin(siteUrl)],
    test: {
      environment: 'jsdom',
      setupFiles: ['./src/test/setup.ts'],
      include: ['src/**/*.test.{ts,tsx}'],
      globals: true,
    },
  };
});
