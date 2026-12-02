import localFont from "next/font/local";

export const interVariable = localFont({
  src: "../../public/fonts/inter/InterVariable.woff2",
  weight: "100 900",
  variable: "--font-inter",
  display: "swap",
  fallback: ["Arial", "sans-serif"],
});

interface TypographyScale {
  readonly body: {
    readonly lg: string;
    readonly md: string;
    readonly sm: string;
    readonly xs: string;
  };
  readonly display: {
    readonly lg: string;
    readonly md: string;
    readonly sm: string;
    readonly xl: string;
  };
  readonly heading: {
    readonly lg: string;
    readonly md: string;
    readonly sm: string;
    readonly xl: string;
  };
  readonly label: {
    readonly md: string;
    readonly sm: string;
  };
}

/** Semantic type roles shared by pages and reusable components. */
export const typography = {
  display: {
    xl: "font-display text-display-xl",
    lg: "font-display text-display-lg",
    md: "font-display text-display-md",
    sm: "font-display text-display-sm",
  },
  heading: {
    xl: "font-sans text-heading-xl",
    lg: "font-sans text-heading-lg",
    md: "font-sans text-heading-md",
    sm: "font-sans text-heading-sm",
  },
  body: {
    lg: "font-sans text-body-xl text-pretty",
    md: "font-sans text-body-md text-pretty",
    sm: "font-sans text-body-sm text-pretty",
    xs: "font-sans text-body-xs text-pretty",
  },
  label: {
    md: "font-sans text-label-md",
    sm: "font-sans text-label-sm",
  },
} as const satisfies TypographyScale;
