import type { AccessType, Category } from '../generated/prisma/enums.js';

type SampleLink = {
  maxDownloads: number;
  downloadsUsed: number;
  createdHoursAgo: number;
  /** Negative means that the link has already ended. */
  endsInHours: number;
  events: { type: AccessType; device: string; hoursAgo: number }[];
};

type SampleDocument = {
  file: string;
  name: string;
  category: Category;
  mimeType: string;
  links: SampleLink[];
};

/** What every demo visitor starts with. The files are in server/sample-files. */
export const SAMPLE_DOCUMENTS: SampleDocument[] = [
  {
    file: 'rent-agreement.pdf',
    name: 'Rent agreement 2026',
    category: 'RENT',
    mimeType: 'application/pdf',
    links: [
      {
        maxDownloads: 3,
        downloadsUsed: 2,
        createdHoursAgo: 5,
        endsInHours: 1.5,
        events: [
          { type: 'OPENED', device: 'Chrome on Android', hoursAgo: 4 },
          { type: 'DOWNLOADED', device: 'Chrome on Android', hoursAgo: 3.9 },
          { type: 'DOWNLOADED', device: 'Safari on iPhone', hoursAgo: 0.3 },
        ],
      },
    ],
  },
  {
    file: 'class-12-marksheet.pdf',
    name: 'Class 12 marksheet',
    category: 'MARKSHEET',
    mimeType: 'application/pdf',
    links: [
      {
        maxDownloads: 5,
        downloadsUsed: 1,
        createdHoursAgo: 0.5,
        endsInHours: 1.9,
        events: [{ type: 'DOWNLOADED', device: 'Edge on Windows', hoursAgo: 0.4 }],
      },
    ],
  },
  {
    file: 'electricity-bill.png',
    name: 'Electricity bill, November',
    category: 'BILL',
    mimeType: 'image/png',
    links: [
      {
        maxDownloads: 1,
        downloadsUsed: 0,
        createdHoursAgo: 48,
        endsInHours: -24,
        events: [{ type: 'OPENED', device: 'Firefox on Windows', hoursAgo: 40 }],
      },
    ],
  },
  {
    file: 'health-insurance.pdf',
    name: 'Health insurance policy',
    category: 'INSURANCE',
    mimeType: 'application/pdf',
    links: [],
  },
];
