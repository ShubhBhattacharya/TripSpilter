import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, it, expect, vi, afterEach } from 'vitest';
import {
  resolveTripCoverImage,
  formatDestinationLabel,
  formatTripDateRange,
  formatTripDuration,
  LEGACY_DEFAULT_MANALI_PHOTO_ID,
} from '../src/lib/trips/destination-cover';
import { TripCard } from '../src/components/dashboard/TripCard';
import { FeaturedTripSpotlight } from '../src/components/trips/FeaturedTripSpotlight';
import type { Trip } from '../src/types/trip';

vi.mock('next/link', () => ({
  default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) =>
    React.createElement('a', { href, ...rest }, children),
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
  usePathname: () => '/trips',
}));

vi.mock('../src/components/auth/AuthProvider', () => ({
  useAuth: () => ({
    user: null,
    profile: null,
    isLoading: false,
    isConfigured: false,
    setShowOnboarding: vi.fn(),
    signOut: vi.fn(),
    signInAsDemo: vi.fn(),
    updateProfile: vi.fn(),
  }),
}));

describe('Destination Cover & Label Utilities', () => {
  it('resolves distinct destination-specific photographs instead of repeating one default image', () => {
    const manali = resolveTripCoverImage('Manali, Himachal Pradesh');
    const goa = resolveTripCoverImage('Goa');
    const jaipur = resolveTripCoverImage('Jaipur, Rajasthan');
    const udaipur = resolveTripCoverImage('Udaipur, Rajasthan');
    const munnar = resolveTripCoverImage('Munnar, Kerala');

    const distinct = new Set([manali, goa, jaipur, udaipur, munnar]);
    expect(distinct.size).toBe(5);
  });

  it('replaces legacy hardcoded Manali fallback URL when destination is not Manali', () => {
    const legacyUrl = `https://images.unsplash.com/${LEGACY_DEFAULT_MANALI_PHOTO_ID}?auto=format&fit=crop&w=1200&q=80`;
    const goaResolved = resolveTripCoverImage('Goa', legacyUrl);
    expect(goaResolved).not.toContain(LEGACY_DEFAULT_MANALI_PHOTO_ID);

    const manaliPreserved = resolveTripCoverImage('Manali, Himachal Pradesh', legacyUrl);
    expect(manaliPreserved).toBe(legacyUrl);
  });

  it('preserves explicit custom cover URLs', () => {
    const custom = 'https://cdn.example.com/custom-goa-cover.jpg';
    expect(resolveTripCoverImage('Goa', custom)).toBe(custom);
  });

  it('formats destination labels cleanly without inventing unknown states', () => {
    expect(formatDestinationLabel('Jaipur, Rajasthan')).toEqual({
      primary: 'Jaipur',
      secondary: 'Rajasthan',
      full: 'Jaipur, Rajasthan',
    });
    expect(formatDestinationLabel('Goa')).toEqual({
      primary: 'Goa',
      secondary: 'India',
      full: 'Goa, India',
    });
    expect(formatDestinationLabel('Custom Offbeat Valley')).toEqual({
      primary: 'Custom Offbeat Valley',
      secondary: null,
      full: 'Custom Offbeat Valley',
    });
  });

  it('formats ISO and month-name date ranges and computes real duration', () => {
    const range = formatTripDateRange('2026-12-15', '2026-12-20');
    expect(range).toContain('2026');
    expect(range).toContain('Dec');
    expect(formatTripDuration('2026-12-15', '2026-12-20')).toBe('6 days');
    expect(formatTripDuration('24 Nov 2026', '29 Nov 2026')).toBe('6 days');
    expect(formatTripDuration('2026-12-20', '2026-12-15')).toBeNull();
  });
});

describe('Redesigned TripCard, FeaturedTripSpotlight & MyTripsPage UI', () => {
  const originalDemoEnv = process.env.NEXT_PUBLIC_DEMO_MODE;

  afterEach(() => {
    if (originalDemoEnv === undefined) {
      delete process.env.NEXT_PUBLIC_DEMO_MODE;
    } else {
      process.env.NEXT_PUBLIC_DEMO_MODE = originalDemoEnv;
    }
  });

  const sampleTrip: Trip = {
    id: 'trip-jaipur-test',
    title: 'Royal Jaipur Circuit',
    tagline: 'Heritage forts and palaces',
    destination: 'Jaipur, Rajasthan',
    coverImage: '',
    startDate: '2026-12-10',
    endDate: '2026-12-14',
    budget: 30000,
    totalSpend: 12000,
    status: 'UPCOMING',
    members: [],
    itinerary: [],
    polls: [],
    bookings: [],
    vendorSplits: [],
    debts: [],
  };

  it('renders TripCard with budget, spent, remaining, duration, destination and View Trip action', () => {
    const html = renderToStaticMarkup(React.createElement(TripCard, { trip: sampleTrip }));
    expect(html).toContain('Royal Jaipur Circuit');
    expect(html).toContain('Jaipur');
    expect(html).toContain('Rajasthan');
    expect(html).toContain('Upcoming');
    expect(html).toContain('5 days');
    expect(html).toContain('Budget');
    expect(html).toContain('Spent');
    expect(html).toContain('Remaining');
    expect(html).toContain('18,000');
    expect(html).toContain('40% of budget used');
    expect(html).toContain('View Trip');
    expect(html).toContain('href="/trips/trip-jaipur-test"');
    expect(html).toContain('Shared outing');
  });

  it('renders FeaturedTripSpotlight with horizontal editorial structure and financial summary', () => {
    const html = renderToStaticMarkup(
      React.createElement(FeaturedTripSpotlight, { trip: sampleTrip })
    );
    expect(html).toContain('Featured Outing');
    expect(html).toContain('Royal Jaipur Circuit');
    expect(html).toContain('Total Budget');
    expect(html).toContain('Amount Spent');
    expect(html).toContain('40% of budget utilized');
    expect(html).toContain('View Trip');
  });

  it('renders MyTripsPage Travel Space hero, floating command dock, featured spotlight, grid and utilities', async () => {
    process.env.NEXT_PUBLIC_DEMO_MODE = 'true';
    const mod = await import('../src/app/trips/page');
    const html = renderToStaticMarkup(React.createElement(mod.default));

    expect(html).toContain('Your Travel Space');
    expect(html).toContain('Create New Trip');
    expect(html).toContain('Join with Code');
    expect(html).toContain('Search by trip name or destination...');
    expect(html).toContain('All Trips');
    expect(html).toContain('Active Outings');
    expect(html).toContain('Upcoming');
    expect(html).toContain('Completed');
    expect(html).toContain('Featured Outing');
    expect(html).toContain('More Trips &amp; Outings');
    expect(html).toContain('Scan Merchant QR');
    expect(html).toContain('60 Destinations');
    expect(html).toContain('3D Travel HQ');
    expect(html).toContain('Expense HQ');
    expect(html).toContain('View Trip');
  });
});
