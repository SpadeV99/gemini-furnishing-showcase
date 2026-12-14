export interface GeminiBranch {
  id: string;
  name: string;
  region: string;
  address: string;
  landmark?: string;
  phones: Array<{ label: string; number: string }>;
  email: string;
  hours: string;
  facebookUrl: string;
  messengerUrl: string;
  instagramUrl?: string;
  isConfigured: boolean;
}

export const GEMINI_BRANCHES: GeminiBranch[] = [
  {
    id: 'abulug-cagayan',
    name: 'Abulug Branch',
    region: 'Cagayan Valley',
    address: 'Libertad, Abulug, Cagayan',
    landmark: 'In front of Libertad Elementary School',
    phones: [
      { label: 'Christine', number: '0967-913-2078' },
      { label: 'Ellaine', number: '0926-397-5144' },
      { label: 'Roxane', number: '0945-135-0150' },
      { label: 'Angel', number: '0935-011-3352' },
    ],
    email: 'geminifurnishing11@gmail.com',
    hours: 'Open Daily · Online & Showroom Inquiries',
    facebookUrl: 'https://www.facebook.com/profile.php?id=100093064846083',
    messengerUrl: 'https://m.me/115538318221255',
    instagramUrl: 'https://www.instagram.com/gemini_furnishing',
    isConfigured: true,
  },
  {
    id: 'tuguegarao-cagayan',
    name: 'Tuguegarao Branch',
    region: 'Cagayan Valley · Ilocos',
    address: '147 Corner J. Carag St., Maharlika Highway, Brgy. Leonarda, Tuguegarao City',
    phones: [
      { label: 'Primary Desk', number: '0921-993-6154' },
      { label: 'Sales Desk 2', number: '0920-277-1275' },
      { label: 'Sales Desk 3', number: '0975-435-0723' },
      { label: 'Sales Desk 4', number: '0945-956-4593' },
    ],
    email: 'geminifurnishingtugue@gmail.com',
    hours: 'Open Daily · Online & Showroom Inquiries',
    facebookUrl: 'https://www.facebook.com/profile.php?id=61563277952548',
    messengerUrl: 'https://m.me/61563277952548',
    isConfigured: true,
  },
  {
    id: 'tabuk-kalinga',
    name: 'Tabuk Branch',
    region: 'Kalinga',
    address: 'Purok 7, Bacras-Cagayan Rd., Bulanao, Tabuk City, Kalinga',
    landmark: 'Beside Sea Oil Gasoline Station',
    phones: [
      { label: 'Sales Desk 1', number: '0917-866-1190' },
      { label: 'Sales Desk 2', number: '0919-674-3768' },
    ],
    email: 'geminifurnishingtabuk@gmail.com',
    hours: 'Mon – Sat · 08:00 – 17:00 (Closed Sundays)',
    facebookUrl: 'https://www.facebook.com/profile.php?id=61574587798317',
    messengerUrl: 'https://m.me/61574587798317',
    isConfigured: true,
  },
];
