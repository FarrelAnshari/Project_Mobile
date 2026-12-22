/**
 * Parkin — Smart Campus Parking
 * Utility: Centralized Error Handling & Defensive Payload Validation
 *
 * Menangani 4 skenario error secara konsisten dan aman:
 *  1. NETWORK_TIMEOUT  — koneksi terputus / offline / timeout
 *  2. API_FAILURE      — respons HTTP 4xx / 5xx dari server
 *  3. INVALID_RESPONSE — format JSON/payload tidak sesuai ekspektasi
 *  4. UNEXPECTED_STATE — kesalahan tak terduga di luar alur normal
 *
 * Tidak pernah mengekspos stack trace atau detail internal ke pengguna.
 */

import type { ErrorType } from '../components/ErrorState';

export type AppErrorCategory =
  | 'NETWORK_TIMEOUT'
  | 'API_FAILURE'
  | 'INVALID_RESPONSE'
  | 'UNEXPECTED_STATE';

export interface NormalizedAppError {
  category: AppErrorCategory;
  title: string;
  userMessage: string;
  httpStatus?: number;
  retryable: boolean;
  errorStateType: ErrorType;
}

export class InvalidResponseError extends Error {
  readonly category: AppErrorCategory = 'INVALID_RESPONSE';

  constructor(message = 'Format data dari server tidak sesuai.') {
    super(message);
    this.name = 'InvalidResponseError';
  }
}

const TECHNICAL_MESSAGE_PATTERN =
  /(typeerror:|syntaxerror:|referenceerror:|rangeerror:|network request failed|json parse|unexpected token|cannot read propert|undefined is not|null is not|stack trace|\bat\s+\S+\s+\(|econnrefused|enotfound|fetch failed)/i;

/**
 * Pastikan pesan yang ditampilkan ke pengguna selalu ramah dan bebas detail teknis.
 */
export function sanitizeUserMessage(rawMessage?: string, fallback?: string): string {
  const defaultMsg =
    fallback || 'Terjadi kendala saat memproses permintaan. Silakan coba lagi.';
  if (!rawMessage || typeof rawMessage !== 'string') return defaultMsg;

  const trimmed = rawMessage.trim();
  if (!trimmed) return defaultMsg;

  // Jangan tampilkan pesan multi-baris mirip stack trace atau error JS mentah
  if (trimmed.includes('\n') || TECHNICAL_MESSAGE_PATTERN.test(trimmed)) {
    return defaultMsg;
  }

  return trimmed.length > 180 ? `${trimmed.slice(0, 177)}...` : trimmed;
}

/**
 * Klasifikasikan error apa pun menjadi objek terstruktur yang siap dirender UI.
 */
export function classifyError(err: unknown): NormalizedAppError {
  const candidate = err as {
    name?: string;
    message?: string;
    status?: number;
    code?: string;
    category?: AppErrorCategory;
  } | null;

  const name = candidate?.name ?? '';
  const code = candidate?.code ?? '';
  const status = typeof candidate?.status === 'number' ? candidate.status : undefined;
  const rawMessage = typeof candidate?.message === 'string' ? candidate.message : '';

  // 1. Network timeout / offline
  if (
    name === 'AbortError' ||
    code === 'TIMEOUT' ||
    code === 'NETWORK_ERROR' ||
    status === 0 ||
    status === 408 ||
    /network request failed|failed to fetch|offline|timeout|econnrefused|enotfound/i.test(rawMessage)
  ) {
    return {
      category: 'NETWORK_TIMEOUT',
      title: 'Koneksi Bermasalah',
      userMessage:
        status === 408 || code === 'TIMEOUT' || name === 'AbortError'
          ? 'Permintaan melebihi batas waktu. Periksa jaringan lalu coba lagi.'
          : 'Koneksi bermasalah. Periksa jaringan internet Anda lalu coba lagi.',
      httpStatus: status,
      retryable: true,
      errorStateType: 'network',
    };
  }

  // 2. Invalid / unexpected API response
  if (
    err instanceof InvalidResponseError ||
    err instanceof SyntaxError ||
    code === 'INVALID_RESPONSE' ||
    candidate?.category === 'INVALID_RESPONSE' ||
    /json parse|unexpected token|bukan json|struktur response|tidak memenuhi format/i.test(rawMessage)
  ) {
    return {
      category: 'INVALID_RESPONSE',
      title: 'Data Belum Dapat Ditampilkan',
      userMessage: 'Data dari server belum dapat ditampilkan. Silakan muat ulang.',
      httpStatus: status,
      retryable: true,
      errorStateType: 'server',
    };
  }

  // 3. API failure (HTTP 4xx / 5xx)
  if (code === 'HTTP_ERROR' || (typeof status === 'number' && status >= 400)) {
    if (status === 401 || status === 403) {
      return {
        category: 'API_FAILURE',
        title: status === 401 ? 'Sesi Berakhir' : 'Akses Ditolak',
        userMessage:
          status === 401
            ? 'Sesi Anda telah berakhir. Silakan login kembali.'
            : 'Anda tidak memiliki izin untuk melakukan tindakan ini.',
        httpStatus: status,
        retryable: false,
        errorStateType: 'auth',
      };
    }

    if (status === 404) {
      return {
        category: 'API_FAILURE',
        title: 'Data Tidak Ditemukan',
        userMessage: 'Data yang Anda cari tidak tersedia saat ini.',
        httpStatus: status,
        retryable: false,
        errorStateType: 'not_found',
      };
    }

    if (status === 422) {
      return {
        category: 'API_FAILURE',
        title: 'Data Tidak Valid',
        userMessage: sanitizeUserMessage(
          rawMessage,
          'Data yang dikirim tidak valid. Periksa kembali isian Anda.'
        ),
        httpStatus: status,
        retryable: false,
        errorStateType: 'generic',
      };
    }

    if (status === 429) {
      return {
        category: 'API_FAILURE',
        title: 'Terlalu Banyak Permintaan',
        userMessage: 'Terlalu banyak permintaan dalam waktu singkat. Tunggu sebentar lalu coba lagi.',
        httpStatus: status,
        retryable: true,
        errorStateType: 'server',
      };
    }

    return {
      category: 'API_FAILURE',
      title: 'Layanan Sedang Bermasalah',
      userMessage:
        typeof status === 'number' && status >= 500
          ? 'Layanan sedang bermasalah. Silakan coba kembali beberapa saat lagi.'
          : sanitizeUserMessage(rawMessage, 'Permintaan tidak dapat diproses. Silakan coba lagi.'),
      httpStatus: status,
      retryable: typeof status === 'number' ? status >= 500 : true,
      errorStateType: 'server',
    };
  }

  // 4. Empty data khusus dari parkingApi
  if (code === 'EMPTY_DATA') {
    return {
      category: 'INVALID_RESPONSE',
      title: 'Belum Ada Data',
      userMessage: 'Belum ada data area parkir yang tersedia saat ini.',
      httpStatus: status,
      retryable: true,
      errorStateType: 'not_found',
    };
  }

  // 5. Unexpected state / error tak terduga
  return {
    category: 'UNEXPECTED_STATE',
    title: 'Terjadi Kendala',
    userMessage: sanitizeUserMessage(
      rawMessage,
      'Terjadi kendala yang tidak terduga. Silakan kembali atau coba lagi.'
    ),
    httpStatus: status,
    retryable: true,
    errorStateType: 'generic',
  };
}

/**
 * Validasi payload API secara defensif agar layar tidak crash saat response tidak valid.
 */
export function validateApiPayload<T>(
  payload: unknown,
  guard: (value: unknown) => value is T,
  contextLabel = 'response'
): T {
  if (!guard(payload)) {
    throw new InvalidResponseError(`Struktur ${contextLabel} tidak sesuai format yang diharapkan.`);
  }
  return payload;
}
