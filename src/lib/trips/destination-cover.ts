import { DESTINATIONS } from '../../data/destinations';

export const LEGACY_DEFAULT_MANALI_PHOTO_ID = 'photo-1626621341517-bbf3d9990a23';

const CURATED_DESTINATION_POOL: Array<{ keywords: string[]; imageUrl: string }> = [
  {
    keywords: ['goa', 'baga', 'calangute', 'anjuna', 'panaji', 'palolem', 'varkala', 'kovalam', 'andaman', 'havelock', 'lakshadweep', 'bali', 'phuket', 'maldives', 'beach', 'island', 'coast'],
    imageUrl: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?q=80&w=1000&auto=format&fit=crop',
  },
  {
    keywords: ['jaipur', 'jodhpur', 'bikaner', 'pushkar', 'jaisalmer', 'desert', 'palace', 'rajasthan'],
    imageUrl: 'https://images.unsplash.com/photo-1599661046289-e31897846e41?q=80&w=1000&auto=format&fit=crop',
  },
  {
    keywords: ['udaipur', 'mount abu', 'lake', 'pichola'],
    imageUrl: 'https://images.unsplash.com/photo-1589308078059-be1415eab4c3?q=80&w=1000&auto=format&fit=crop',
  },
  {
    keywords: ['ladakh', 'leh', 'spiti', 'zanskar', 'pangong', 'nubra', 'tibet'],
    imageUrl: 'https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?q=80&w=1000&auto=format&fit=crop',
  },
  {
    keywords: ['manali', 'solang', 'rohtang', 'dharamshala', 'mcleodganj', 'bir', 'kullu'],
    imageUrl: 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?q=80&w=1000&auto=format&fit=crop',
  },
  {
    keywords: ['shimla', 'ooty', 'nainital', 'mussoorie', 'kufri', 'hill', 'pine'],
    imageUrl: 'https://images.unsplash.com/photo-1589182373726-e4f658ab50f0?q=80&w=1000&auto=format&fit=crop',
  },
  {
    keywords: ['munnar', 'wayanad', 'kodaikanal', 'tea', 'plantation', 'valparai'],
    imageUrl: 'https://images.unsplash.com/photo-1593693397690-362cb9666fc2?q=80&w=1000&auto=format&fit=crop',
  },
  {
    keywords: ['alleppey', 'alappuzha', 'kochi', 'cochin', 'kumarakom', 'kerala', 'backwater'],
    imageUrl: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?q=80&w=1000&auto=format&fit=crop',
  },
  {
    keywords: ['rishikesh', 'gulmarg', 'auli', 'pachmarhi', 'rafting', 'ganga'],
    imageUrl: 'https://images.unsplash.com/photo-1596895111956-bf1cf0599ce5?q=80&w=1000&auto=format&fit=crop',
  },
  {
    keywords: ['varanasi', 'banaras', 'kashi', 'haridwar', 'ujjain', 'ghat'],
    imageUrl: 'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?q=80&w=1000&auto=format&fit=crop',
  },
  {
    keywords: ['agra', 'taj', 'delhi', 'fatehpur'],
    imageUrl: 'https://images.unsplash.com/photo-1564507592333-c60657eea523?q=80&w=1000&auto=format&fit=crop',
  },
  {
    keywords: ['darjeeling', 'sikkim', 'gangtok', 'kasol', 'parvati', 'tosh', 'srinagar', 'kashmir', 'kaziranga', 'corbett', 'ranthambore', 'mountain', 'trek', 'valley'],
    imageUrl: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?q=80&w=1000&auto=format&fit=crop',
  },
  {
    keywords: ['coorg', 'kodagu', 'hampi', 'mysore', 'mysuru', 'chikmagalur', 'khajuraho', 'karnataka'],
    imageUrl: 'https://images.unsplash.com/photo-1590050752117-238cb0fb12b1?q=80&w=1000&auto=format&fit=crop',
  },
  {
    keywords: ['amritsar', 'pondicherry', 'puducherry', 'madurai', 'kanyakumari', 'chennai', 'temple'],
    imageUrl: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?q=80&w=1000&auto=format&fit=crop',
  },
  {
    keywords: ['mumbai', 'hyderabad', 'kolkata', 'bengaluru', 'bangalore', 'pune', 'singapore', 'dubai', 'london', 'tokyo', 'paris', 'city'],
    imageUrl: 'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?q=80&w=1000&auto=format&fit=crop',
  },
  {
    keywords: ['shillong', 'meghalaya', 'cherrapunji', 'sohra', 'waterfall', 'forest'],
    imageUrl: 'https://images.unsplash.com/photo-1578328819058-b69f3a3b0f6b?q=80&w=1000&auto=format&fit=crop',
  },
  {
    keywords: ['mussoorie', 'yosemite', 'alps', 'switzerland', 'europe', 'nature', 'lake'],
    imageUrl: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?q=80&w=1000&auto=format&fit=crop',
  },
];

const FALLBACK_GALLERY_POOL = [
  'https://images.unsplash.com/photo-1506744038136-46273834b3fb?q=80&w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1589308078059-be1415eab4c3?q=80&w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1544735716-392fe2489ffa?q=80&w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?q=80&w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1599661046289-e31897846e41?q=80&w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?q=80&w=1000&auto=format&fit=crop',
];

function findCatalogDestination(destination?: string) {
  const normalized = (destination || '').trim().toLowerCase();
  if (!normalized) return undefined;

  const primaryToken = normalized.split(',')[0]?.trim() || normalized;

  return DESTINATIONS.find((dest) => {
    const destName = dest.name.toLowerCase();
    const destPrimary = destName.split(',')[0]?.split('(')[0]?.trim() || destName;
    const destState = dest.state.toLowerCase();
    return (
      normalized === destName ||
      normalized.includes(dest.id.replace(/-/g, ' ')) ||
      normalized.includes(destPrimary) ||
      primaryToken === dest.id ||
      (primaryToken.length >= 3 && destPrimary.includes(primaryToken)) ||
      (destState.length >= 4 && normalized === destState)
    );
  });
}

function hashDestination(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 31 + value.charCodeAt(i)) >>> 0;
  }
  return hash;
}

/**
 * Resolves a destination-specific cover photograph for a trip.
 * Preserves intentional custom cover URLs while upgrading missing or
 * legacy hardcoded Manali fallback URLs for other destinations.
 */
export function resolveTripCoverImage(
  destination?: string,
  existingCoverImage?: string | null
): string {
  const normalizedDest = (destination || '').trim().toLowerCase();
  const isLegacyDefault =
    !existingCoverImage ||
    !existingCoverImage.trim() ||
    existingCoverImage.includes(LEGACY_DEFAULT_MANALI_PHOTO_ID);

  const isActuallyManaliOrNearby =
    normalizedDest.includes('manali') ||
    normalizedDest.includes('kullu') ||
    normalizedDest.includes('solang') ||
    normalizedDest.includes('dharamshala');

  if (existingCoverImage && !isLegacyDefault) {
    return existingCoverImage;
  }

  if (existingCoverImage && isLegacyDefault && isActuallyManaliOrNearby) {
    return existingCoverImage;
  }

  const catalogMatch = findCatalogDestination(destination);
  if (catalogMatch?.heroImage) {
    return catalogMatch.heroImage;
  }

  if (normalizedDest) {
    for (const bucket of CURATED_DESTINATION_POOL) {
      if (bucket.keywords.some((kw) => normalizedDest.includes(kw))) {
        return bucket.imageUrl;
      }
    }
    const idx = hashDestination(normalizedDest) % FALLBACK_GALLERY_POOL.length;
    return FALLBACK_GALLERY_POOL[idx];
  }

  return FALLBACK_GALLERY_POOL[0];
}

/**
 * Formats destination and state/country cleanly without inventing data.
 */
export function formatDestinationLabel(destination?: string): {
  primary: string;
  secondary: string | null;
  full: string;
} {
  const raw = (destination || 'Destination').trim();
  if (!raw) {
    return { primary: 'Destination', secondary: null, full: 'Destination' };
  }

  if (raw.includes(',')) {
    const parts = raw
      .split(',')
      .map((p) => p.trim())
      .filter(Boolean);
    const primary = parts[0] || raw;
    const secondary = parts.slice(1).join(', ') || null;
    return {
      primary,
      secondary,
      full: secondary ? `${primary}, ${secondary}` : primary,
    };
  }

  const catalogMatch = findCatalogDestination(raw);
  if (catalogMatch) {
    const state = catalogMatch.state.trim();
    const secondary =
      state.toLowerCase() === raw.toLowerCase() ? 'India' : `${state}, India`;
    return {
      primary: raw,
      secondary,
      full: `${raw}, ${secondary}`,
    };
  }

  return { primary: raw, secondary: null, full: raw };
}

const MONTH_FORMATTER = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

const MONTH_SHORT_FORMATTER = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
});

function parseDateAny(value?: string): Date | null {
  if (!value) return null;
  const trimmed = value.trim();
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})/.exec(trimmed);
  if (isoMatch) {
    const year = Number(isoMatch[1]);
    const month = Number(isoMatch[2]) - 1;
    const day = Number(isoMatch[3]);
    const parsed = new Date(Date.UTC(year, month, day));
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }

  const dmyMatch = /^(\d{1,2})\s+([A-Za-z]{3,9})\s+(\d{4})$/.exec(trimmed);
  if (dmyMatch) {
    const parsed = new Date(`${dmyMatch[2]} ${dmyMatch[1]}, ${dmyMatch[3]} UTC`);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }

  return null;
}

/**
 * Formats a trip start-to-end date range cleanly (e.g. "15 Dec – 20 Dec 2026").
 */
export function formatTripDateRange(startDate?: string, endDate?: string): string {
  const start = parseDateAny(startDate);
  const end = parseDateAny(endDate);

  if (start && end) {
    if (start.getUTCFullYear() === end.getUTCFullYear()) {
      return `${MONTH_SHORT_FORMATTER.format(start)} – ${MONTH_FORMATTER.format(end)}`;
    }
    return `${MONTH_FORMATTER.format(start)} – ${MONTH_FORMATTER.format(end)}`;
  }

  if (start) return MONTH_FORMATTER.format(start);
  if (end) return MONTH_FORMATTER.format(end);
  if (startDate && endDate) return `${startDate} – ${endDate}`;
  return startDate || endDate || 'Dates TBD';
}

/**
 * Computes real trip duration label (e.g. "6 days") from valid start & end dates.
 */
export function formatTripDuration(startDate?: string, endDate?: string): string | null {
  const start = parseDateAny(startDate);
  const end = parseDateAny(endDate);
  if (!start || !end) return null;

  const diffDays = Math.round((end.getTime() - start.getTime()) / 86400000) + 1;
  if (!Number.isFinite(diffDays) || diffDays < 1 || diffDays > 365) return null;
  return diffDays === 1 ? '1 day' : `${diffDays} days`;
}
