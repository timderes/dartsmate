import { Head, Html, Main, NextScript } from "next/document";
import { ColorSchemeScript } from "@mantine/core";
import { i18n } from "next-i18next/pages";
import i18next from "../../next-i18next.config";
import { APP_NAME } from "../utils/constants";

/**
 * Content Security Policy for the packaged app. Next.js and Mantine need
 * inline scripts and styles; everything else is restricted to the app itself.
 * It is skipped in development, where hot reloading needs `eval`.
 */
const CONTENT_SECURITY_POLICY = [
  "default-src 'self' app:",
  "script-src 'self' app: 'unsafe-inline'",
  "style-src 'self' app: 'unsafe-inline'",
  "img-src 'self' app: data: blob:",
  "font-src 'self' app: data:",
  // wss: is needed for the multiplayer signaling relays; narrow it down once the relays are fixed.
  "connect-src 'self' app: wss:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self' app:",
].join("; ");

const Document = () => {
  const defaultLocale = i18next.i18n.defaultLocale;

  return (
    <Html lang={i18n?.resolvedLanguage ?? defaultLocale}>
      <Head title={APP_NAME}>
        {process.env.NODE_ENV === "production" && (
          <meta
            httpEquiv="Content-Security-Policy"
            content={CONTENT_SECURITY_POLICY}
          />
        )}
        <ColorSchemeScript defaultColorScheme="auto" />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
};

export default Document;
