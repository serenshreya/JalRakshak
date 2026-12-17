import brandData from '../../brand.config.json';

export interface BrandConfig {
  readonly brandMode: string;
  readonly siteName: string;
  readonly shortName: string;
  readonly siteDescription: string;
  readonly moduleName: string;
  readonly moduleTagline: string;
  readonly moduleDescription: string;
  readonly titlePattern: string;
  readonly themeColorLight: string;
  readonly themeColorDark: string;
  readonly backgroundColorLight: string;
  readonly backgroundColorDark: string;
  readonly colors: {
    readonly navy: string;
    readonly teal: string;
    readonly ink: string;
    readonly paper: string;
    readonly surface: string;
    readonly waterBlue: string;
    readonly amber: string;
    readonly red: string;
    readonly green: string;
  };
  readonly logos: {
    readonly lightLockup: string;
    readonly darkLockup: string;
    readonly iconMark: string;
    readonly monochromeNavy: string;
    readonly monochromeWhite: string;
    readonly ogImage: string;
    readonly twitterImage: string;
  };
  readonly repositoryUrl: string;
  readonly locationContext: string;
  readonly defaultSiteUrl: string;
}

export const BRAND: BrandConfig = brandData;

export function formatPageTitle(pageTitle?: string): string {
  if (!pageTitle || pageTitle.trim().length === 0) {
    return `${BRAND.siteName} — ${BRAND.moduleName}`;
  }
  return BRAND.titlePattern.replace('{pageTitle}', pageTitle.trim());
}
