declare namespace Cloudflare {
  interface Env {
    DB: D1Database;
    BUCKET?: R2Bucket;
    ZEYNEX_DEV_ADMIN_EMAIL_HASHES?: string;
  }
}
