// formatters.js - Formatting utilities

/**
 * Format amount: no decimals if integer, 2 decimals otherwise
 */
export const fmtAmount = (n) => {
  if (n === null || n === undefined || n === '') return '';
  const num = parseFloat(n);
  if (isNaN(num)) return String(n);
  if (Math.abs(num - Math.round(num)) < 1e-9) {
    return Math.round(num).toLocaleString('fr-FR');
  }
  return num.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

/**
 * Parse display date dd/mm/yyyy → ISO yyyy-mm-dd
 */
export const parseDisplayDate = (s) => {
  if (!s) return null;
  const parts = s.trim().split('/');
  if (parts.length === 3) {
    const [d, m, y] = parts;
    return `${y}-${m.padStart(2,'0')}-${d.padStart(2,'0')}`;
  }
  return null;
};

/**
 * ISO date → display dd/mm/yyyy
 */
export const isoToDisplay = (iso) => {
  if (!iso) return '';
  const parts = iso.split('-');
  if (parts.length === 3) return `${parts[2]}/${parts[1]}/${parts[0]}`;
  return iso;
};

/**
 * Today as ISO string
 */
export const todayISO = () => {
  return new Date().toISOString().split('T')[0];
};

/**
 * Today as display string
 */
export const todayDisplay = () => isoToDisplay(todayISO());

/**
 * Get month date range
 */
export const getMonthRange = (year, month) => {
  const from = `${year}-${String(month).padStart(2,'0')}-01`;
  const lastDay = new Date(year, month, 0).getDate();
  const to = `${year}-${String(month).padStart(2,'0')}-${String(lastDay).padStart(2,'0')}`;
  return { from, to };
};

/**
 * Meta key helpers
 */
export const metaKeyCaisse = (year, month) => `initial_caisse_${year}_${String(month).padStart(2,'0')}`;
export const metaKeyBanque = (year, month) => `initial_banque_${year}_${String(month).padStart(2,'0')}`;

// ============================================================
// NUMBER TO FRENCH WORDS
// ============================================================

const UNITES = ['', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf',
  'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf'];

const DIZAINES = ['', '', 'vingt', 'trente', 'quarante', 'cinquante', 'soixante', 'soixante', 'quatre-vingt', 'quatre-vingt'];

const belowHundred = (n) => {
  if (n < 20) return UNITES[n];
  const d = Math.floor(n / 10);
  const u = n % 10;
  if (d === 7) {
    return u === 0 ? 'soixante-dix' : `soixante-${UNITES[10 + u]}`;
  }
  if (d === 9) {
    return u === 0 ? 'quatre-vingt-dix' : `quatre-vingt-${UNITES[10 + u]}`;
  }
  if (d === 8) {
    return u === 0 ? 'quatre-vingts' : `quatre-vingt-${UNITES[u]}`;
  }
  if (u === 1 && d !== 8) return `${DIZAINES[d]}-et-un`;
  if (u === 0) return DIZAINES[d];
  return `${DIZAINES[d]}-${UNITES[u]}`;
};

const belowThousand = (n) => {
  if (n === 0) return '';
  const h = Math.floor(n / 100);
  const r = n % 100;
  let result = '';
  if (h === 1) result = 'cent';
  else if (h > 1) result = `${UNITES[h]} cent`;
  if (r > 0) {
    if (h > 0) result += ' ';
    result += belowHundred(r);
  } else if (h > 1) {
    result += 's'; // cents prend un s si rien après
  }
  return result;
};

export const numberToWords = (amount) => {
  const num = Math.abs(parseFloat(amount));
  if (isNaN(num)) return '';
  const intPart = Math.floor(num);
  const centPart = Math.round((num - intPart) * 100);

  const convertInt = (n) => {
    if (n === 0) return 'zéro';
    const millions = Math.floor(n / 1000000);
    const thousands = Math.floor((n % 1000000) / 1000);
    const rest = n % 1000;
    let parts = [];
    if (millions > 0) {
      parts.push(millions === 1 ? 'un million' : `${belowThousand(millions)} millions`);
    }
    if (thousands > 0) {
      parts.push(thousands === 1 ? 'mille' : `${belowThousand(thousands)} mille`);
    }
    if (rest > 0) {
      parts.push(belowThousand(rest));
    }
    return parts.join(' ');
  };

  let result = convertInt(intPart);
  result += ' franc' + (intPart > 1 ? 's' : '');
  if (centPart > 0) {
    result += ` et ${convertInt(centPart)} centime${centPart > 1 ? 's' : ''}`;
  }
  if (parseFloat(amount) < 0) result = 'moins ' + result;
  // capitalize first letter
  return result.charAt(0).toUpperCase() + result.slice(1);
};

// French month names
export const MONTHS_FR = [
  'Janvier','Février','Mars','Avril','Mai','Juin',
  'Juillet','Août','Septembre','Octobre','Novembre','Décembre'
];

export const MONTHS_FR_UPPER = MONTHS_FR.map(m => m.toUpperCase());
