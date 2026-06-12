export interface PasswordResult {
  score: number;
  label: "Very Weak" | "Weak" | "Fair" | "Strong" | "Very Strong";
  color: string;
  checks: {
    length: boolean;
    lowercase: boolean;
    uppercase: boolean;
    numbers: boolean;
    symbols: boolean;
    noCommonPatterns: boolean;
  };
  feedback: string[];
  suggestions: string[];
  timeToCrack: string;
}

const COMMON_PASSWORDS = new Set([
  "password", "123456", "12345678", "qwerty", "abc123", "monkey",
  "123456789", "letmein", "password1", "1234567890", "admin",
  "welcome", "iloveyou", "sunshine", "master", "dragon",
  "passw0rd", "trustno1", "shadow", "123123",
]);

const COMMON_PATTERNS = [
  /^12345/, /^qwerty/i, /^asdfgh/i, /^zxcvbn/i,
  /^password/i, /^admin/i, /^login/i,
  /(.)\1{2,}/,
  /(?:abc|bcd|cde|def|efg|fgh|ghi|hij|ijk|jkl|klm|lmn|mno|nop|opq|pqr|qrs|rst|stu|tuv|uvw|vwx|wxy|xyz)/i,
  /(?:123|234|345|456|567|678|789|890)/,
];

function isCommonPattern(password: string): boolean {
  if (COMMON_PASSWORDS.has(password.toLowerCase())) return true;
  for (const pattern of COMMON_PATTERNS) {
    if (pattern.test(password)) return true;
  }
  return false;
}

function estimateCrackTime(score: number, length: number): string {
  const base = Math.pow(10, score * 1.5);
  const lengthFactor = Math.pow(2, length / 2);
  const seconds = base * lengthFactor;

  if (seconds < 1) return "instantly";
  if (seconds < 60) return `${Math.round(seconds)} seconds`;
  if (seconds < 3600) return `${Math.round(seconds / 60)} minutes`;
  if (seconds < 86400) return `${Math.round(seconds / 3600)} hours`;
  if (seconds < 31536000) return `${Math.round(seconds / 86400)} days`;
  if (seconds < 315360000) return `${Math.round(seconds / 31536000)} months`;
  return `${Math.round(seconds / 31536000)} years`;
}

function generateSuggestions(password: string): string[] {
  const suggestions: string[] = [];

  if (password.length < 12) {
    const diff = 12 - password.length;
    suggestions.push(`Add ${diff} more character${diff !== 1 ? "s" : ""} (aim for 12+)`);
  }

  if (!/[a-z]/.test(password)) suggestions.push("Add lowercase letters");
  if (!/[A-Z]/.test(password)) suggestions.push("Add uppercase letters");
  if (!/\d/.test(password)) suggestions.push("Add numbers");
  if (!/[^a-zA-Z0-9]/.test(password)) suggestions.push("Add special characters (!@#$%^&*)");

  if (isCommonPattern(password)) {
    suggestions.push("Avoid common words, sequences, or repeated characters");
  }

  return suggestions;
}

function generatePasswordAlternatives(): string[] {
  const alternatives: string[] = [];
  const upper = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const lower = "abcdefghijklmnopqrstuvwxyz";
  const digits = "0123456789";
  const symbols = "!@#$%^&*()-_=+[]{}|;:,.<>?";

  const allChars = upper + lower + digits + symbols;

  function generatePassword(length: number): string {
    let password = "";

    password += upper[Math.floor(Math.random() * upper.length)];
    password += lower[Math.floor(Math.random() * lower.length)];
    password += digits[Math.floor(Math.random() * digits.length)];
    password += symbols[Math.floor(Math.random() * symbols.length)];

    for (let i = password.length; i < length; i++) {
      password += allChars[Math.floor(Math.random() * allChars.length)];
    }

    return password.split("").sort(() => Math.random() - 0.5).join("");
  }

  for (let i = 0; i < 3; i++) {
    alternatives.push(generatePassword(16 + Math.floor(Math.random() * 8)));
  }

  return alternatives;
}

export function analyzePassword(password: string): PasswordResult {
  if (!password) {
    return {
      score: 0,
      label: "Very Weak",
      color: "#ef4444",
      checks: {
        length: false,
        lowercase: false,
        uppercase: false,
        numbers: false,
        symbols: false,
        noCommonPatterns: true,
      },
      feedback: ["Enter a password to analyze"],
      suggestions: [],
      timeToCrack: "N/A",
    };
  }

  const checks = {
    length: password.length >= 8,
    lowercase: /[a-z]/.test(password),
    uppercase: /[A-Z]/.test(password),
    numbers: /\d/.test(password),
    symbols: /[^a-zA-Z0-9]/.test(password),
    noCommonPatterns: !isCommonPattern(password),
  };

  let score = 0;

  if (password.length >= 8) score += 10;
  if (password.length >= 12) score += 10;
  if (password.length >= 16) score += 10;

  if (checks.lowercase) score += 10;
  if (checks.uppercase) score += 15;
  if (checks.numbers) score += 15;
  if (checks.symbols) score += 20;

  if (checks.noCommonPatterns) score += 10;

  const uniqueChars = new Set(password).size;
  score += Math.min(uniqueChars, 10);

  const entropy = password.length * Math.log2(
    (checks.lowercase ? 26 : 0) +
    (checks.uppercase ? 26 : 0) +
    (checks.numbers ? 10 : 0) +
    (checks.symbols ? 32 : 0) +
    (password.length > 0 ? 1 : 0)
  );
  score += Math.min(entropy / 10, 10);

  score = Math.min(Math.max(Math.round(score), 0), 100);

  let label: PasswordResult["label"];
  let color: string;

  if (score < 25) { label = "Very Weak"; color = "#ef4444"; }
  else if (score < 50) { label = "Weak"; color = "#f97316"; }
  else if (score < 70) { label = "Fair"; color = "#eab308"; }
  else if (score < 90) { label = "Strong"; color = "#22c55e"; }
  else { label = "Very Strong"; color = "#16a34a"; }

  const feedback: string[] = [];
  if (!checks.length) feedback.push("Password should be at least 8 characters");
  if (!checks.lowercase) feedback.push("Include lowercase letters");
  if (!checks.uppercase) feedback.push("Include uppercase letters");
  if (!checks.numbers) feedback.push("Include numbers");
  if (!checks.symbols) feedback.push("Include special characters");
  if (!checks.noCommonPatterns) feedback.push("Avoid common patterns or sequences");

  return {
    score,
    label,
    color,
    checks,
    feedback,
    suggestions: generateSuggestions(password),
    timeToCrack: estimateCrackTime(score / 100, password.length),
  };
}

export function generateStrongPasswords(): string[] {
  return generatePasswordAlternatives();
}
