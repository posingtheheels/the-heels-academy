This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Píxel de Meta (Meta Ads)

El píxel mide las conversiones de los anuncios. Su ID **no va en el código** (el repositorio es público): se lee de la variable `NEXT_PUBLIC_META_PIXEL_ID`.

**Dónde se configura en Vercel:** proyecto → *Settings* → *Environment Variables* → añadir `NEXT_PUBLIC_META_PIXEL_ID` con el ID del píxel (Meta Business → Administrador de eventos → Orígenes de datos), marcando *Production* (y *Preview* si se quiere probar ahí). Después hay que **volver a desplegar** (*Deployments* → *Redeploy*): las variables `NEXT_PUBLIC_` se incrustan al compilar.

Cómo funciona:

- Sin la variable no se carga nada y no aparece el banner de cookies.
- Con ella aparece un banner con «Aceptar» y «Rechazar». El script de `connect.facebook.net` solo se carga tras aceptar; la decisión se guarda en `localStorage` (`th-cookies`).
- Eventos (solo con consentimiento y sin datos personales en los parámetros):
  - `PageView` en cada página.
  - `Lead` al enviar la ficha de `/solicitud` y al pedir el dossier en `/programa`.
  - `CompleteRegistration` al inscribirse en `/masterclass`.
  - `Purchase` (`value` + `currency: EUR`) en `/vale`, la página a la que vuelven los enlaces de pago de `/regalo`. Se cuenta una vez por compra, con el código del vale como `eventID`.

La lógica está en `src/lib/meta-pixel.ts` y `src/components/consent/MetaPixel.tsx`.
