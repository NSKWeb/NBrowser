// User Agent Database for Nika Browser
// Realistic, current browser user agents (2024)

export interface UserAgent {
  string: string;
  browser: {
    name: string;
    version: string;
    major: string;
    minor?: string;
  };
  engine: {
    name: string;
    version: string;
  };
  os: {
    name: string;
    version: string;
    type: 'windows' | 'macos' | 'linux' | 'ios' | 'android' | 'chromeos';
  };
  device: {
    type: 'desktop' | 'mobile' | 'tablet';
    model?: string;
    vendor?: string;
  };
}

export const USER_AGENT_LIBRARY: UserAgent[] = [
  // Windows 11 - Chrome
  {
    string: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36",
    browser: { name: "Chrome", version: "121.0.0.0", major: "121", minor: "0.0.0" },
    engine: { name: "Blink", version: "121" },
    os: { name: "Windows", version: "10.0", type: "windows" },
    device: { type: "desktop" }
  },
  {
    string: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    browser: { name: "Chrome", version: "120.0.0.0", major: "120", minor: "0.0.0" },
    engine: { name: "Blink", version: "120" },
    os: { name: "Windows", version: "10.0", type: "windows" },
    device: { type: "desktop" }
  },
  {
    string: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36",
    browser: { name: "Chrome", version: "119.0.0.0", major: "119", minor: "0.0.0" },
    engine: { name: "Blink", version: "119" },
    os: { name: "Windows", version: "10.0", type: "windows" },
    device: { type: "desktop" }
  },

  // Windows 11 - Firefox
  {
    string: "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:123.0) Gecko/20100101 Firefox/123.0",
    browser: { name: "Firefox", version: "123.0", major: "123" },
    engine: { name: "Gecko", version: "123.0" },
    os: { name: "Windows", version: "10.0", type: "windows" },
    device: { type: "desktop" }
  },
  {
    string: "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:122.0) Gecko/20100101 Firefox/122.0",
    browser: { name: "Firefox", version: "122.0", major: "122" },
    engine: { name: "Gecko", version: "122.0" },
    os: { name: "Windows", version: "10.0", type: "windows" },
    device: { type: "desktop" }
  },

  // Windows 11 - Edge
  {
    string: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36 Edg/121.0.0.0",
    browser: { name: "Edge", version: "121.0.0.0", major: "121", minor: "0.0.0" },
    engine: { name: "Blink", version: "121" },
    os: { name: "Windows", version: "10.0", type: "windows" },
    device: { type: "desktop" }
  },
  {
    string: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 Edg/120.0.0.0",
    browser: { name: "Edge", version: "120.0.0.0", major: "120", minor: "0.0.0" },
    engine: { name: "Blink", version: "120" },
    os: { name: "Windows", version: "10.0", type: "windows" },
    device: { type: "desktop" }
  },

  // macOS - Chrome
  {
    string: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36",
    browser: { name: "Chrome", version: "121.0.0.0", major: "121", minor: "0.0.0" },
    engine: { name: "Blink", version: "121" },
    os: { name: "macOS", version: "10.15.7", type: "macos" },
    device: { type: "desktop" }
  },
  {
    string: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_14_6) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    browser: { name: "Chrome", version: "120.0.0.0", major: "120", minor: "0.0.0" },
    engine: { name: "Blink", version: "120" },
    os: { name: "macOS", version: "10.14.6", type: "macos" },
    device: { type: "desktop" }
  },

  // macOS - Safari
  {
    string: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2.1 Safari/605.1.15",
    browser: { name: "Safari", version: "17.2.1", major: "17", minor: "2.1" },
    engine: { name: "WebKit", version: "605.1.15" },
    os: { name: "macOS", version: "10.15.7", type: "macos" },
    device: { type: "desktop" }
  },
  {
    string: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.1.2 Safari/605.1.15",
    browser: { name: "Safari", version: "17.1.2", major: "17", minor: "1.2" },
    engine: { name: "WebKit", version: "605.1.15" },
    os: { name: "macOS", version: "10.15.7", type: "macos" },
    device: { type: "desktop" }
  },

  // macOS - Firefox
  {
    string: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:123.0) Gecko/20100101 Firefox/123.0",
    browser: { name: "Firefox", version: "123.0", major: "123" },
    engine: { name: "Gecko", version: "123.0" },
    os: { name: "macOS", version: "10.15", type: "macos" },
    device: { type: "desktop" }
  },

  // Linux - Chrome
  {
    string: "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36",
    browser: { name: "Chrome", version: "121.0.0.0", major: "121", minor: "0.0.0" },
    engine: { name: "Blink", version: "121" },
    os: { name: "Linux", version: "x86_64", type: "linux" },
    device: { type: "desktop" }
  },
  {
    string: "Mozilla/5.0 (X11; Ubuntu; Linux x86_64; rv:122.0) Gecko/20100101 Firefox/122.0",
    browser: { name: "Firefox", version: "122.0", major: "122" },
    engine: { name: "Gecko", version: "122.0" },
    os: { name: "Ubuntu", version: "x86_64", type: "linux" },
    device: { type: "desktop" }
  },

  // iOS - Safari
  {
    string: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_2_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2.1 Mobile/15E148 Safari/604.1",
    browser: { name: "Safari", version: "17.2.1", major: "17", minor: "2.1" },
    engine: { name: "WebKit", version: "605.1.15" },
    os: { name: "iOS", version: "17.2.1", type: "ios" },
    device: { type: "mobile", model: "iPhone", vendor: "Apple" }
  },
  {
    string: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_1_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.1.2 Mobile/15E148 Safari/604.1",
    browser: { name: "Safari", version: "17.1.2", major: "17", minor: "1.2" },
    engine: { name: "WebKit", version: "605.1.15" },
    os: { name: "iOS", version: "17.1.2", type: "ios" },
    device: { type: "mobile", model: "iPhone", vendor: "Apple" }
  },

  // iOS - Chrome
  {
    string: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_2_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/121.0.6167.138 Mobile/15E148 Safari/604.1",
    browser: { name: "Chrome", version: "121.0.6167.138", major: "121", minor: "0.6167.138" },
    engine: { name: "Blink", version: "121" },
    os: { name: "iOS", version: "17.2.1", type: "ios" },
    device: { type: "mobile", model: "iPhone", vendor: "Apple" }
  },

  // Android - Chrome
  {
    string: "Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.6167.143 Mobile Safari/537.36",
    browser: { name: "Chrome", version: "121.0.6167.143", major: "121", minor: "0.6167.143" },
    engine: { name: "Blink", version: "121" },
    os: { name: "Android", version: "14", type: "android" },
    device: { type: "mobile", model: "SM-S918B", vendor: "Samsung" }
  },
  {
    string: "Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.6099.109 Mobile Safari/537.36",
    browser: { name: "Chrome", version: "120.0.6099.109", major: "120", minor: "0.6099.109" },
    engine: { name: "Blink", version: "120" },
    os: { name: "Android", version: "13", type: "android" },
    device: { type: "mobile", model: "Pixel 7", vendor: "Google" }
  },
  {
    string: "Mozilla/5.0 (Linux; Android 13; SM-G991B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.6045.193 Mobile Safari/537.36",
    browser: { name: "Chrome", version: "119.0.6045.193", major: "119", minor: "0.6045.193" },
    engine: { name: "Blink", version: "119" },
    os: { name: "Android", version: "13", type: "android" },
    device: { type: "mobile", model: "SM-G991B", vendor: "Samsung" }
  },

  // Android - Firefox
  {
    string: "Mozilla/5.0 (Mobile; rv:123.0) Gecko/123.0 Firefox/123.0",
    browser: { name: "Firefox", version: "123.0", major: "123" },
    engine: { name: "Gecko", version: "123.0" },
    os: { name: "Android", version: "unknown", type: "android" },
    device: { type: "mobile" }
  },

  // iPad - Safari
  {
    string: "Mozilla/5.0 (iPad; CPU OS 17_2_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2.1 Mobile/15E148 Safari/604.1",
    browser: { name: "Safari", version: "17.2.1", major: "17", minor: "2.1" },
    engine: { name: "WebKit", version: "605.1.15" },
    os: { name: "iPadOS", version: "17.2.1", type: "ios" },
    device: { type: "tablet", model: "iPad", vendor: "Apple" }
  },

  // Samsung Tablet - Chrome
  {
    string: "Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.6167.143 Safari/537.36",
    browser: { name: "Chrome", version: "121.0.6167.143", major: "121", minor: "0.6167.143" },
    engine: { name: "Blink", version: "121" },
    os: { name: "Android", version: "14", type: "android" },
    device: { type: "tablet", model: "SM-X710", vendor: "Samsung" }
  }
];

export function getRandomUserAgent(
  osType?: UserAgent['os']['type'],
  browserName?: UserAgent['browser']['name']
): UserAgent {
  let candidates = USER_AGENT_LIBRARY;
  
  if (osType) {
    candidates = candidates.filter(ua => ua.os.type === osType);
  }
  
  if (browserName) {
    candidates = candidates.filter(ua => ua.browser.name === browserName);
  }
  
  if (candidates.length === 0) {
    candidates = USER_AGENT_LIBRARY;
  }
  
  return candidates[Math.floor(Math.random() * candidates.length)];
}

export function getUserAgentByOptions(options: {
  os?: UserAgent['os']['type'];
  browser?: UserAgent['browser']['name'];
  device?: UserAgent['device']['type'];
}): UserAgent {
  let candidates = USER_AGENT_LIBRARY;
  
  if (options.os) {
    candidates = candidates.filter(ua => ua.os.type === options.os);
  }
  
  if (options.browser) {
    candidates = candidates.filter(ua => ua.browser.name === options.browser);
  }
  
  if (options.device) {
    candidates = candidates.filter(ua => ua.device.type === options.device);
  }
  
  if (candidates.length === 0) {
    candidates = USER_AGENT_LIBRARY;
  }
  
  return candidates[Math.floor(Math.random() * candidates.length)];
}