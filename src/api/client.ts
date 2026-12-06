import axios, {AxiosError, AxiosRequestConfig} from 'axios';

const BASE_URL = 'https://dogapi.dog/api/v2';
const MAX_RETRIES = 3;
const BASE_DELAY_MS = 400;

export const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 20000,
  headers: {
    Accept: 'application/json',
  },
});

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function shouldRetry(error: unknown): boolean {
  if (!axios.isAxiosError(error)) {
    return false;
  }
  const axiosError = error as AxiosError;
  if (!axiosError.response) {
    return true;
  }
  const status = axiosError.response.status;
  return status === 429 || status >= 500;
}

export async function requestWithRetry<T>(
  config: AxiosRequestConfig,
  retries = MAX_RETRIES,
): Promise<T> {
  let attempt = 0;
  while (attempt <= retries) {
    try {
      const response = await apiClient.request<T>(config);
      return response.data;
    } catch (error) {
      if (attempt === retries || !shouldRetry(error)) {
        throw error;
      }
      await sleep(BASE_DELAY_MS * 2 ** attempt);
      attempt += 1;
    }
  }
  // unreachable, keeps TS happy
  throw new Error('request failed');
}
