import type { Core } from '@strapi/strapi';

/** Origins allowed to call the REST/GraphQL API from a browser (e.g. adsign.live). */
const defaultCorsOrigins = [
  'https://adsign.live',
  'https://www.adsign.live',
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  'http://localhost:4321',
  'http://127.0.0.1:4321',
];

const config = ({ env }: Core.Config.Shared.ConfigParams): Core.Config.Middlewares => {
  const fromEnv = env('CORS_ORIGIN');
  const origin = fromEnv
    ? fromEnv
        .split(',')
        .map((o) => o.trim())
        .filter(Boolean)
    : defaultCorsOrigins;

  return [
    'strapi::logger',
    'strapi::errors',
    'strapi::security',
    {
      name: 'strapi::cors',
      config: {
        origin,
        headers: ['Content-Type', 'Authorization', 'Origin', 'Accept'],
      },
    },
    'strapi::poweredBy',
    'strapi::query',
    'strapi::body',
    'strapi::session',
    'strapi::favicon',
    'strapi::public',
  ];
};

export default config;
