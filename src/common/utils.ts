

export const RefreshConfig:Record<string,number> = {
  interval_30s:1000 * 30,
  interval_1m:1000 * 60 * 1,
  interval_5m:1000 * 60 * 5,
  interval_10m:1000 * 60 * 10,
}


export function scrollToAnchor(anchorName: string,animate:boolean = true) {
  if (anchorName) {
    let anchorElement = document.getElementById(anchorName);
    if (anchorElement) { anchorElement.scrollIntoView({ block: 'start', behavior: animate ? 'smooth' : 'auto' }); }
  }
}

export function formatAddress(address:any,len = 4){
  if (!address) return''
  const add_str = String(address)
  return add_str.slice(0,len+2) + '...' + add_str.slice(-len)
}

export function getDeadLine(min = 20) {
  return "0x" + (Math.floor(new Date().getTime() / 1000) + min * 60).toString(16)
}

export function getHashScanLink(chainID:number){
  switch (chainID) {
    case 97:
      return 'https://testnet.bscscan.com/tx/'
    case 56:
      return 'https://bscscan.com/tx/'
    case 5500:
      return 'https://explorer.godechain.com/tx/'
    default:
      break;
  }
}

export function formatNumber(num: string | number): string {
  if (num === null || num === undefined || num === '') return '0';

  const strNum = typeof num === 'number' ? num.toString() : num;
  let plainStr = strNum;
  if (strNum.includes('e') || strNum.includes('E')) {
    plainStr = Number(strNum).toFixed(18);
  }

  const match = plainStr.match(/^0\.(0+)(\d+)/);
  if (match) {
    const zeros = match[1].length;
    const digits = match[2].slice(0, 3);
    return `0.{${zeros}}${digits}`;
  }

  const n = Number(plainStr);
  if (isNaN(n)) return '0';

  if (n >= 1_000_000_000) {
    return (n / 1_000_000_000).toFixed(1) + ' B';
  }
  if (n >= 1_000_000) {
    return (n / 1_000_000).toFixed(1) + ' M';
  }
  if (n >= 1_000) {
    return (n / 1_000).toFixed(1) + ' K';
  }
  if (n === 0) {
    return '0';
  }
  return n.toFixed(4);
}

export const generateNonce = () => {
  const str1 = Math.random().toString(36).substring(2)
  const str2 = Date.now()
  const chars = (str1 + str2).split('');
  return chars.sort(() => Math.random() - 0.5).join('');
}

export function msToDhms(ms: number | string): { days: string; hours: string; minutes: string; seconds: string } {
  ms = Number(ms);
  const days = Math.floor(ms / (86400 * 1000));
  const hours = Math.floor((ms % (86400 * 1000)) / (3600 * 1000));
  const minutes = Math.floor((ms % (3600 * 1000)) / (60 * 1000));
  const seconds = Math.floor((ms % (60 * 1000)) / 1000);
  
  return { 
    days: String(days).padStart(2, '0'),
    hours: String(hours).padStart(2, '0'),
    minutes: String(minutes).padStart(2, '0'),
    seconds: String(seconds).padStart(2, '0')
  };
}
