/** Only public editorial content may use the legacy best-effort mirror.
 * Clinical, financial, stock, identity and patient records require durable APIs.
 */
export const REFERENCE_SYNC_KEYS = new Set(['zenithrx_health_articles_v1']);
export const isReferenceSyncKey = (key:string) => REFERENCE_SYNC_KEYS.has(key);
