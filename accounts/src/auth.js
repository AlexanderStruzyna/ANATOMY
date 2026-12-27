// Sign-in: a 6-digit code by email, for people who are already on the list. Better Auth keeps the codes and sessions.
// None of its own web addresses are exposed; index.js calls the three it needs.
import { env, waitUntil } from 'cloudflare:workers';
import { betterAuth } from 'better-auth';
import { emailOTP } from 'better-auth/plugins/email-otp';
import { sendCode } from './mail.js';

const enc = new TextEncoder();
let hmacKey;
/** Keyed hash, so a copy of the database alone cannot reveal codes, email addresses or IP addresses. */
export async function keyed(text) {
  hmacKey ??= await crypto.subtle.importKey('raw', enc.encode(env.AUTH_SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return [...new Uint8Array(await crypto.subtle.sign('HMAC', hmacKey, enc.encode(text)))].map(b => b.toString(16).padStart(2, '0')).join('');
}

let made;
export const auth = () => made ??= betterAuth({
  database: env.DB,
  secret: env.AUTH_SECRET,
  baseURL: env.BASE_URL,
  basePath: '/api/auth',
  trustedOrigins: [env.BASE_URL],
  logger: { level: 'error' },
  telemetry: { enabled: false },
  session: { expiresIn: 30 * 86400, updateAge: 86400 },
  user: { additionalFields: { role: { type: 'string', input: false, defaultValue: 'member' } } },
  rateLimit: { enabled: false },   // index.js has its own limits: a whole class can share one IP address
  advanced: {
    cookiePrefix: 'anatomyplus',
    ipAddress: { disableIpTracking: true },
    backgroundTasks: { handler: waitUntil },
  },
  databaseHooks: {
    session: { create: { before: async s => ({ data: { ...s, ipAddress: null, userAgent: null } }) } },
  },
  plugins: [emailOTP({
    otpLength: 6,
    expiresIn: 600,
    allowedAttempts: 3,
    disableSignUp: true,
    storeOTP: { hash: otp => keyed('code:' + otp) },
    sendVerificationOTP: async ({ email, otp, type }) => { if (type === 'sign-in') await sendCode(email, otp); },
  })],
});
