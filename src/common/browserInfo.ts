/**
 * 浏览器详细信息接口
 */
export interface BrowserInfo {
  // 浏览器信息
  browser: {
    name: string;
    version: string;
    fullVersion: string;
  };
  // 操作系统信息
  os: {
    name: string;
    version: string;
    platform: string;
  };
  // 设备信息
  device: {
    type: 'mobile' | 'tablet' | 'desktop' | 'unknown';
    vendor: string;
    model: string;
  };
  // 屏幕信息
  screen: {
    width: number;
    height: number;
    availWidth: number;
    availHeight: number;
    colorDepth: number;
    pixelDepth: number;
    orientation?: string;
  };
  // 窗口信息
  window: {
    innerWidth: number;
    innerHeight: number;
    outerWidth: number;
    outerHeight: number;
  };
  // 语言和时区
  locale: {
    language: string;
    languages: string[];
    timezone: string;
    timezoneOffset: number;
  };
  // 功能支持
  features: {
    cookieEnabled: boolean;
    localStorage: boolean;
    sessionStorage: boolean;
    indexedDB: boolean;
    geolocation: boolean;
    webGL: boolean;
    webWorker: boolean;
    serviceWorker: boolean;
    touchSupport: boolean;
  };
  // 网络信息
  network: {
    connectionType?: string;
    effectiveType?: string;
    downlink?: number;
    rtt?: number;
  };
  // 其他信息
  userAgent: string;
  referrer: string;
  url: string;
  timestamp: string;
}

/**
 * 检测浏览器名称和版本
 */
function detectBrowser(): { name: string; version: string; fullVersion: string } {
  const ua = navigator.userAgent;
  let browserName = 'Unknown';
  let browserVersion = 'Unknown';
  let fullVersion = 'Unknown';

  // Chrome
  if (ua.includes('Chrome') && !ua.includes('Edg') && !ua.includes('OPR') && !ua.includes('Brave')) {
    browserName = 'Chrome';
    const match = ua.match(/Chrome\/([\d.]+)/);
    if (match) {
      browserVersion = match[1].split('.')[0];
      fullVersion = match[1];
    }
  }
  // Edge
  else if (ua.includes('Edg')) {
    browserName = 'Edge';
    const match = ua.match(/Edg\/([\d.]+)/);
    if (match) {
      browserVersion = match[1].split('.')[0];
      fullVersion = match[1];
    }
  }
  // Firefox
  else if (ua.includes('Firefox')) {
    browserName = 'Firefox';
    const match = ua.match(/Firefox\/([\d.]+)/);
    if (match) {
      browserVersion = match[1].split('.')[0];
      fullVersion = match[1];
    }
  }
  // Safari
  else if (ua.includes('Safari') && !ua.includes('Chrome')) {
    browserName = 'Safari';
    const match = ua.match(/Version\/([\d.]+)/);
    if (match) {
      browserVersion = match[1].split('.')[0];
      fullVersion = match[1];
    }
  }
  // Opera
  else if (ua.includes('OPR')) {
    browserName = 'Opera';
    const match = ua.match(/OPR\/([\d.]+)/);
    if (match) {
      browserVersion = match[1].split('.')[0];
      fullVersion = match[1];
    }
  }
  // Brave
  else if (ua.includes('Brave')) {
    browserName = 'Brave';
    const match = ua.match(/Chrome\/([\d.]+)/);
    if (match) {
      browserVersion = match[1].split('.')[0];
      fullVersion = match[1];
    }
  }

  return { name: browserName, version: browserVersion, fullVersion };
}

/**
 * 检测操作系统
 */
function detectOS(): { name: string; version: string; platform: string } {
  const ua = navigator.userAgent;
  const platform = navigator.platform;
  let osName = 'Unknown';
  let osVersion = 'Unknown';

  // Windows
  if (ua.includes('Windows')) {
    osName = 'Windows';
    if (ua.includes('Windows NT 10.0')) osVersion = '10';
    else if (ua.includes('Windows NT 6.3')) osVersion = '8.1';
    else if (ua.includes('Windows NT 6.2')) osVersion = '8';
    else if (ua.includes('Windows NT 6.1')) osVersion = '7';
    else if (ua.includes('Windows NT 6.0')) osVersion = 'Vista';
    else if (ua.includes('Windows NT 5.1')) osVersion = 'XP';
  }
  // macOS
  else if (ua.includes('Mac OS X') || ua.includes('Macintosh')) {
    osName = 'macOS';
    const match = ua.match(/Mac OS X ([\d_]+)/);
    if (match) {
      osVersion = match[1].replace(/_/g, '.');
    }
  }
  // iOS
  else if (ua.includes('iPhone') || ua.includes('iPad') || ua.includes('iPod')) {
    osName = 'iOS';
    const match = ua.match(/OS ([\d_]+)/);
    if (match) {
      osVersion = match[1].replace(/_/g, '.');
    }
  }
  // Android
  else if (ua.includes('Android')) {
    osName = 'Android';
    const match = ua.match(/Android ([\d.]+)/);
    if (match) {
      osVersion = match[1];
    }
  }
  // Linux
  else if (ua.includes('Linux')) {
    osName = 'Linux';
  }

  return { name: osName, version: osVersion, platform };
}

/**
 * 检测设备类型
 */
function detectDevice(): { type: 'mobile' | 'tablet' | 'desktop' | 'unknown'; vendor: string; model: string } {
  const ua = navigator.userAgent;
  let type: 'mobile' | 'tablet' | 'desktop' | 'unknown' = 'unknown';
  let vendor = 'Unknown';
  let model = 'Unknown';

  // 移动设备
  if (/iPhone|iPod|Android|webOS|BlackBerry|IEMobile|Opera Mini/i.test(ua)) {
    if (/iPad/i.test(ua)) {
      type = 'tablet';
    } else {
      type = 'mobile';
    }

    // iPhone
    if (ua.includes('iPhone')) {
      vendor = 'Apple';
      const match = ua.match(/iPhone(?:.*OS ([\d_]+))?/);
      if (match) {
        model = 'iPhone';
      }
    }
    // iPad
    else if (ua.includes('iPad')) {
      vendor = 'Apple';
      model = 'iPad';
    }
    // Android
    else if (ua.includes('Android')) {
      vendor = 'Google';
      const match = ua.match(/Android.*?;\s*([^)]+)\)/);
      if (match) {
        model = match[1].trim();
      }
    }
  } else {
    type = 'desktop';
    vendor = 'Unknown';
    model = 'Desktop';
  }

  return { type, vendor, model };
}

/**
 * 检测屏幕方向
 */
function getScreenOrientation(): string {
  if (screen.orientation) {
    return screen.orientation.type || 'unknown';
  }
  // 降级方案
  return window.innerWidth > window.innerHeight ? 'landscape' : 'portrait';
}

/**
 * 检测网络信息
 */
function getNetworkInfo(): {
  connectionType?: string;
  effectiveType?: string;
  downlink?: number;
  rtt?: number;
} {
  const nav = navigator as any;
  if (nav.connection) {
    return {
      connectionType: nav.connection.type,
      effectiveType: nav.connection.effectiveType,
      downlink: nav.connection.downlink,
      rtt: nav.connection.rtt,
    };
  } else if (nav.mozConnection) {
    return {
      connectionType: nav.mozConnection.type,
      effectiveType: nav.mozConnection.effectiveType,
      downlink: nav.mozConnection.downlink,
      rtt: nav.mozConnection.rtt,
    };
  } else if (nav.webkitConnection) {
    return {
      connectionType: nav.webkitConnection.type,
      effectiveType: nav.webkitConnection.effectiveType,
      downlink: nav.webkitConnection.downlink,
      rtt: nav.webkitConnection.rtt,
    };
  }
  return {};
}

/**
 * 检测功能支持
 */
function detectFeatures(): BrowserInfo['features'] {
  const features: BrowserInfo['features'] = {
    cookieEnabled: navigator.cookieEnabled,
    localStorage: false,
    sessionStorage: false,
    indexedDB: false,
    geolocation: 'geolocation' in navigator,
    webGL: false,
    webWorker: typeof Worker !== 'undefined',
    serviceWorker: 'serviceWorker' in navigator,
    touchSupport: 'ontouchstart' in window || navigator.maxTouchPoints > 0,
  };

  // 检测 localStorage
  try {
    localStorage.setItem('test', 'test');
    localStorage.removeItem('test');
    features.localStorage = true;
  } catch (e) {
    features.localStorage = false;
  }

  // 检测 sessionStorage
  try {
    sessionStorage.setItem('test', 'test');
    sessionStorage.removeItem('test');
    features.sessionStorage = true;
  } catch (e) {
    features.sessionStorage = false;
  }

  // 检测 indexedDB
  features.indexedDB = 'indexedDB' in window;

  // 检测 WebGL
  try {
    const canvas = document.createElement('canvas');
    features.webGL = !!(canvas.getContext('webgl') || canvas.getContext('experimental-webgl'));
  } catch (e) {
    features.webGL = false;
  }

  return features;
}

/**
 * 获取浏览器详细信息
 * @returns 浏览器详细信息对象
 */
export function getBrowserInfo(): BrowserInfo {
  const browser = detectBrowser();
  const os = detectOS();
  const device = detectDevice();
  const network = getNetworkInfo();
  const features = detectFeatures();

  return {
    browser,
    os,
    device,
    screen: {
      width: screen.width,
      height: screen.height,
      availWidth: screen.availWidth,
      availHeight: screen.availHeight,
      colorDepth: screen.colorDepth,
      pixelDepth: screen.pixelDepth,
      orientation: getScreenOrientation(),
    },
    window: {
      innerWidth: window.innerWidth,
      innerHeight: window.innerHeight,
      outerWidth: window.outerWidth,
      outerHeight: window.outerHeight,
    },
    locale: {
      language: navigator.language,
      languages: [...(navigator.languages || [navigator.language])],
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      timezoneOffset: new Date().getTimezoneOffset(),
    },
    features,
    network,
    userAgent: navigator.userAgent,
    referrer: document.referrer,
    url: window.location.href,
    timestamp: new Date().toISOString(),
  };
}

/**
 * 格式化浏览器信息为字符串（用于调试）
 */
export function formatBrowserInfo(info?: BrowserInfo): string {
  const browserInfo = info || getBrowserInfo();
  return JSON.stringify(browserInfo, null, 2);
}

/**
 * 打印浏览器信息到控制台
 */
export function logBrowserInfo(): void {
  const info = getBrowserInfo();
  console.group('🌐 浏览器详细信息');
  console.log('浏览器:', `${info.browser.name} ${info.browser.fullVersion}`);
  console.log('操作系统:', `${info.os.name} ${info.os.version}`);
  console.log('设备:', `${info.device.type} - ${info.device.vendor} ${info.device.model}`);
  console.log('屏幕:', `${info.screen.width}x${info.screen.height} (可用: ${info.screen.availWidth}x${info.screen.availHeight})`);
  console.log('窗口:', `${info.window.innerWidth}x${info.window.innerHeight}`);
  console.log('语言:', info.locale.language);
  console.log('时区:', info.locale.timezone);
  console.log('功能支持:', info.features);
  console.log('网络信息:', info.network);
  console.log('完整信息:', info);
  console.groupEnd();
}

