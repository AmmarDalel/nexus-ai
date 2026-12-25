/* -------------------------------------------------------------------------- */
/*                                   Storage                                  */
/* -------------------------------------------------------------------------- */

/** Upper bound of an upload to the storage provider: past it the request fails as unavailable. */
export const STORAGE_UPLOAD_TIMEOUT_MS = 30_000;
