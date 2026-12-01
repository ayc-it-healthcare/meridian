/**
 * The HTML shell for the web build only (iOS and Android never use it).
 *
 * It mirrors Expo Router's default shell and adds two things: a page title,
 * and a robots tag. The web build is currently a private preview, so it
 * tells search engines to stay out. Remove the robots line if Meridian is
 * ever published on the web for patients.
 *
 * headNodes and bodyNodes carry the stylesheet and script tags the build
 * generates. Leaving them out produces a page that never starts.
 */
import { ScrollViewStyleReset, useServerDocumentContext } from 'expo-router/html';
import type { PropsWithChildren } from 'react';

export default function Root({ children }: PropsWithChildren) {
  const { bodyAttributes, bodyNodes, htmlAttributes, headNodes } = useServerDocumentContext();
  return (
    <html lang="en" {...htmlAttributes}>
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no" />
        <meta name="robots" content="noindex,nofollow" />
        <title>Meridian</title>
        <ScrollViewStyleReset />
        {headNodes}
      </head>
      <body {...bodyAttributes}>
        {children}
        {bodyNodes}
      </body>
    </html>
  );
}
