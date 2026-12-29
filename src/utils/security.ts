// Security utilities for the admin panel

// Simple hash function for password (demo purposes)
export async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(password + 'AutoShield_Salt_2024!');
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// Verify password against stored hash
export async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  const hash = await hashPassword(password);
  return hash === storedHash;
}

// Sanitize input to prevent XSS
export function sanitizeInput(input: string): string {
  const div = document.createElement('div');
  div.textContent = input;
  return div.innerHTML;
}

// Sanitize HTML - allow only safe tags
export function sanitizeHTML(html: string): string {
  const allowedTags = ['b', 'i', 'em', 'strong', 'br', 'p', 'span', 'a', 'ul', 'ol', 'li', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6'];
  const temp = document.createElement('div');
  temp.innerHTML = html;
  
  const clean = (node: Element) => {
    const children = Array.from(node.childNodes);
    children.forEach(child => {
      if (child.nodeType === Node.ELEMENT_NODE) {
        const el = child as Element;
        const tagName = el.tagName.toLowerCase();
        if (!allowedTags.includes(tagName)) {
          // Replace disallowed tags with their text content
          const text = document.createTextNode(el.textContent || '');
          node.replaceChild(text, child);
        } else {
          // Remove all attributes except href for links
          const attrs = Array.from(el.attributes);
          attrs.forEach(attr => {
            if (tagName === 'a' && attr.name === 'href') {
              // Only allow http/https/mailto links
              const href = attr.value.toLowerCase();
              if (!href.startsWith('http://') && !href.startsWith('https://') && !href.startsWith('mailto:')) {
                el.removeAttribute(attr.name);
              }
            } else {
              el.removeAttribute(attr.name);
            }
          });
          clean(el);
        }
      }
    });
  };
  
  clean(temp);
  return temp.innerHTML;
}

// Rate limiter for login attempts
class RateLimiter {
  private attempts: number[] = [];
  private maxAttempts: number;
  private windowMs: number;

  constructor(maxAttempts: number = 5, windowMs: number = 300000) {
    this.maxAttempts = maxAttempts;
    this.windowMs = windowMs;
  }

  check(): boolean {
    const now = Date.now();
    this.attempts = this.attempts.filter(t => now - t < this.windowMs);
    return this.attempts.length < this.maxAttempts;
  }

  record(): void {
    this.attempts.push(Date.now());
  }

  getRemainingTime(): number {
    if (this.attempts.length === 0) return 0;
    const oldest = this.attempts[0];
    const remaining = this.windowMs - (Date.now() - oldest);
    return Math.max(0, remaining);
  }
}

export const loginRateLimiter = new RateLimiter(5, 300000); // 5 attempts per 5 minutes

// CSRF token generation
export function generateCSRFToken(): string {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return Array.from(array, b => b.toString(16).padStart(2, '0')).join('');
}

// Session management
export function createSession(): { token: string; expires: number } {
  const token = generateCSRFToken();
  const expires = Date.now() + 3600000; // 1 hour
  return { token, expires };
}

export function isSessionValid(expires: number): boolean {
  return Date.now() < expires;
}

// Validate color values
export function isValidColor(color: string): boolean {
  return /^#([0-9A-Fa-f]{3}){1,2}$/.test(color) || 
         /^rgb\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*\)$/.test(color) ||
         /^rgba\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*,\s*[\d.]+\s*\)$/.test(color);
}

// Validate URL
export function isValidURL(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:' || parsed.protocol === 'mailto:';
  } catch {
    return false;
  }
}
