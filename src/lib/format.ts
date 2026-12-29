export function normalizePhoneNumber(raw: string): string {
  if (!raw) return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  const compact = trimmed.replace(/[\s\-().]/g, '');
  if (/[a-zA-Z]/.test(compact)) return compact.toLowerCase();
  const digits = compact.replace(/[^0-9]/g, '');
  return digits || compact.toLowerCase();
}

export function phoneNumbersMatch(rawA: string, rawB: string): boolean {
  const a = normalizePhoneNumber(rawA);
  const b = normalizePhoneNumber(rawB);
  if (a === b) return true;
  if (!a || !b) return false;
  if (/^[0-9]+$/.test(a) && /^[0-9]+$/.test(b)) {
    const minLen = Math.min(a.length, b.length);
    if (minLen >= 7 && (a.endsWith(b) || b.endsWith(a))) return true;
    if (minLen >= 10 && a.slice(-10) === b.slice(-10)) return true;
    if (minLen >= 5 && Math.abs(a.length - b.length) <= 4 && (a.endsWith(b) || b.endsWith(a))) return true;
  }
  return false;
}

export function formatRelativeTime(ts: number): string {
  if (!ts || !Number.isFinite(ts)) return '';
  const now = new Date();
  const d = new Date(ts);
  const diffMs = now.getTime() - d.getTime();
  if (diffMs >= 0 && diffMs < 60_000) return '刚刚';
  if (diffMs >= 0 && diffMs < 3_600_000) return `${Math.floor(diffMs / 60_000)} 分钟前`;

  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfTarget = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const dayDiff = Math.round((startOfToday - startOfTarget) / 86_400_000);

  if (dayDiff === 0) return `${hh}:${mm}`;
  if (dayDiff === 1) return `昨天 ${hh}:${mm}`;
  if (d.getFullYear() === now.getFullYear()) {
    return `${d.getMonth() + 1}/${d.getDate()} ${hh}:${mm}`;
  }
  return `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()}`;
}

export function extractVerificationCode(body: string): string | null {
  if (!body) return null;
  const hasHint = /(验证码|校验码|动态码|动态密码|确认码|安全码|口令|code|otp|passcode|pin|verify|verification)/i.test(body);
  if (!hasHint) return null;
  const patterns = [
    /(?:验证码|校验码|动态码|动态密码|确认码|安全码|口令|code|otp|passcode|pin)\s*(?:为|是|:|：|is)?\s*[「【\["'(\s]*([0-9]{4,8})/i,
    /\b([0-9]{4,8})\b(?=[^0-9]{0,20}(?:验证码|校验码|动态码|有效|minutes|mins|code|otp))/i,
    /(?<![0-9+-])\b([0-9]{4,8})\b(?![0-9-])/,
  ];
  for (const re of patterns) {
    const m = body.match(re);
    if (m?.[1]) return m[1];
  }
  return null;
}

// Official ITU-T E.164 1-digit and 2-digit country calling codes (prefix-free with 3-digit codes)
const E164_1_DIGIT = new Set(['1', '7']);
const E164_2_DIGIT = new Set([
  '20', '27', '30', '31', '32', '33', '34', '36', '39',
  '40', '41', '43', '44', '45', '46', '47', '48', '49',
  '51', '52', '53', '54', '55', '56', '57', '58',
  '60', '61', '62', '63', '64', '65', '66',
  '81', '82', '84', '86',
  '90', '91', '92', '93', '94', '95', '98',
]);

/**
 * Strip the leading international country calling code (e.g. +852, +1, +86)
 * and formatting characters so only the local phone number remains.
 */
export function stripCountryCode(raw: string): string {
  if (!raw) return '';
  let compact = raw.trim().replace(/[\s\-().]/g, '');
  if (!compact) return '';
  if (compact.startsWith('00')) {
    compact = `+${compact.slice(2)}`;
  }
  if (compact.startsWith('+')) {
    const digits = compact.slice(1).replace(/\D/g, '');
    if (!digits) return '';
    if (E164_1_DIGIT.has(digits.slice(0, 1))) {
      return digits.slice(1);
    }
    if (digits.length > 2 && E164_2_DIGIT.has(digits.slice(0, 2))) {
      return digits.slice(2);
    }
    if (digits.length > 3) {
      return digits.slice(3);
    }
    return digits;
  }
  return compact.replace(/\D/g, '') || compact;
}

export async function copyText(text: string): Promise<boolean> {
  if (!text) return false;
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    ta.style.pointerEvents = 'none';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    ta.setSelectionRange(0, text.length);
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}
