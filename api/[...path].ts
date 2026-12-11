// Vercel invokes this function for /api/* requests. Keep the Express app
// mounted without opening a long-lived listener inside the serverless runtime.
process.env.ZENITHRX_NO_LISTEN = 'true';

const appPromise = import('../server.ts').then(({ app }) => app);

export default async function handler(req: any, res: any) {
  const app = await appPromise;
  return app(req, res);
}
