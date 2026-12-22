/**
 * Parkin — Smart Campus Parking
 * Configuration: REST API Endpoints & Base URL
 *
 * Sumber konfigurasi environment diambil dari src/config/env.ts
 * yang memisahkan development dan production secara otomatis.
 */

import { ENV } from './env';

export { ENV };

export const API_CONFIG = {
  /** Base URL for all REST API requests (HTTPS wajib di production) */
  BASE_URL: ENV.API_BASE_URL,

  /** Online testing endpoint to verify REST API connectivity */
  TEST_URL: 'https://jsonplaceholder.typicode.com/posts/1',

  /** Request timeout in milliseconds */
  TIMEOUT_MS: ENV.API_TIMEOUT_MS,

  /** API Endpoints */
  ENDPOINTS: {
    LOGIN: '/login',
    PROGRAMS: '/programs',
    TEST_CONNECTIVITY: '/posts/1',
    PARKING_AREAS: '/parking-areas',
    PARKING_AREA_DETAIL: (id: string) => `/parking-areas/${id}`,
    REGISTER_PUSH_TOKEN: '/notifications/register',
    LIST_PUSH_TOKENS: '/notifications/tokens',
    SEND_PUSH_NOTIFICATION: '/notifications/send',
  },

  /** Standard headers for JSON requests */
  DEFAULT_HEADERS: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
} as const;
