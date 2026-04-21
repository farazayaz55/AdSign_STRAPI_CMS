import type { Core } from '@strapi/strapi';

/** Astro dev server (default). Override with CLIENT_URL in `.env` for staging/production. */
const defaultClientUrl = 'http://localhost:4321';

const getStrapi = (): Core.Strapi => {
  const instance = (globalThis as { strapi?: Core.Strapi }).strapi;
  if (!instance) {
    throw new Error('Strapi is not initialized yet; preview handler cannot run.');
  }
  return instance;
};

/** Front-end path for the Content Manager preview iframe (Astro routes). */
const getPreviewPathname = (uid: string, document: { slug?: string | null }): string | null => {
  switch (uid) {
    case 'api::article.article': {
      const { slug } = document;
      if (!slug) {
        return '/blog';
      }
      return `/blog/${slug}`;
    }
    default:
      return null;
  }
};

export default ({ env }: Core.Config.Shared.ConfigParams): Core.Config.Admin => {
  const clientUrl = env('CLIENT_URL', defaultClientUrl).replace(/\/$/, '');
  const previewSecret = env('PREVIEW_SECRET');

  return {
    auth: {
      secret: env('ADMIN_JWT_SECRET'),
    },
    apiToken: {
      salt: env('API_TOKEN_SALT'),
    },
    transfer: {
      token: {
        salt: env('TRANSFER_TOKEN_SALT'),
      },
    },
    secrets: {
      encryptionKey: env('ENCRYPTION_KEY'),
    },
    flags: {
      nps: env.bool('FLAG_NPS', true),
      promoteEE: env.bool('FLAG_PROMOTE_EE', true),
    },
    preview: {
      enabled: true,
      config: {
        allowedOrigins: [clientUrl],
        async handler(uid, { documentId, locale, status }) {
          const strapi = getStrapi();
          const document = await strapi.documents(uid as never).findOne({
            documentId,
            ...(locale ? { locale } : {}),
            ...(status === 'draft' || status === 'published' ? { status } : {}),
          });
          const pathname = getPreviewPathname(uid, document);
          if (!pathname) {
            return null;
          }
          const params = new URLSearchParams({
            url: pathname,
            status: status === 'published' ? 'published' : 'draft',
          });
          if (previewSecret) {
            params.set('secret', previewSecret);
          }
          // Trailing slash before `?` matches Astro `trailingSlash: 'always'` (e.g. `/api/preview/`).
          return `${clientUrl}/api/preview/?${params.toString()}`;
        },
      },
    },
  };
};
