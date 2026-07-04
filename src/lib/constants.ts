import env from './env';

export const GET_REQUEST_DATA_LIMIT = env
  .get('GET_REQUEST_DATA_LIMIT', '20')
  .transform(Number);
export const INTERNAL_REQUEST_ALLOWED_TIME_DIFF = env
  .get('INTERNAL_REQUEST_ALLOWED_TIME_DIFF', '300000')
  .transform(Number);
export const MAX_CONCURRENT_DOWNLOADS = env
  .get('MAX_CONCURRENT_DOWNLOADS', '10')
  .transform(Number);
export const TEMP_DIR = env.get('TEMP_DIR', 'tmp').value;
