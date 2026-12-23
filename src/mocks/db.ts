export type DemoUserRole = 'student' | 'moderator' | 'admin';

export interface DemoUserRecord {
  id: string;
  name: string;
  email: string;
  password: string;
  role: DemoUserRole;
  campusId: string;
}

export interface DemoRoom {
  id: string;
  name: string;
}

export interface DemoFloor {
  id: string;
  name: string;
  rooms: DemoRoom[];
}

export interface DemoBuilding {
  id: string;
  name: string;
  code: string;
  floors: DemoFloor[];
}

export interface DemoCampus {
  id: string;
  name: string;
  buildings: DemoBuilding[];
}

export type ItemType = 'lost' | 'found';
export type ItemCategory = 'electronics' | 'accessories' | 'books' | 'keys' | 'bags' | 'other';
export type ItemStatus = 'open' | 'matched' | 'claimed' | 'recovered' | 'withdrawn';

export interface DemoItemRecord {
  id: string;
  referenceCode: string;
  type: ItemType;
  title: string;
  description: string;
  category: ItemCategory;
  status: ItemStatus;
  campusId: string;
  campusName: string;
  buildingId: string;
  buildingName: string;
  floorId: string;
  floorName: string;
  roomId: string;
  roomName: string;
  observedAt: string;
  createdAt: string;
  updatedAt: string;
  reporterId: string;
  photoUrls: string[];
  outdoorPin?: {
    lat: number;
    lng: number;
    accuracyMeters?: number;
    source: 'gps' | 'manual_pin' | 'text_entry';
  };
  locationPhotoUrl?: string;
  /** Kept private for server-side ownership verification; never exposed in public item endpoints. */
  privateDetail?: string;
  isDemo: boolean;
}

export interface DemoUploadRecord {
  assetId: string;
  url: string;
  mimeType: string;
  sizeBytes: number;
}

export const DEMO_CAMPUSES: DemoCampus[] = [
  {
    id: 'campus-north',
    name: 'North Engineering Quad',
    buildings: [
      {
        id: 'bldg-cs',
        name: 'Turing Computer Science Hall',
        code: 'CSB',
        floors: [
          {
            id: 'fl-cs-1',
            name: 'Floor 1',
            rooms: [
              { id: 'rm-cs-101', name: 'Room 101 · Lecture Theatre' },
              { id: 'rm-cs-104', name: 'Room 104 · Systems Lab' },
            ],
          },
          {
            id: 'fl-cs-2',
            name: 'Floor 2',
            rooms: [
              { id: 'rm-cs-202', name: 'Room 202 · AI Studio' },
              { id: 'rm-cs-210', name: 'Room 210 · Reading Lounge' },
            ],
          },
        ],
      },
      {
        id: 'bldg-ee',
        name: 'Faraday Electronics Block',
        code: 'EEB',
        floors: [
          {
            id: 'fl-ee-g',
            name: 'Ground Floor',
            rooms: [
              { id: 'rm-ee-01', name: 'Atrium Lobby' },
              { id: 'rm-ee-05', name: 'Hardware Bench 05' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'campus-central',
    name: 'Central Library Complex',
    buildings: [
      {
        id: 'bldg-lib',
        name: 'Main Knowledge Library',
        code: 'LIB',
        floors: [
          {
            id: 'fl-lib-1',
            name: 'Floor 1',
            rooms: [
              { id: 'rm-lib-101', name: 'Circulation Desk' },
              { id: 'rm-lib-108', name: 'Quiet Study Zone A' },
            ],
          },
          {
            id: 'fl-lib-2',
            name: 'Floor 2',
            rooms: [
              { id: 'rm-lib-204', name: 'Periodicals Wing' },
              { id: 'rm-lib-212', name: 'Group Pod 12' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'campus-south',
    name: 'South Innovation Hub',
    buildings: [
      {
        id: 'bldg-hub',
        name: 'Student Commons & Cafe',
        code: 'SCC',
        floors: [
          {
            id: 'fl-hub-1',
            name: 'Ground Floor',
            rooms: [
              { id: 'rm-hub-01', name: 'Main Commons Courtyard' },
              { id: 'rm-hub-03', name: 'Espresso Counter Seating' },
            ],
          },
        ],
      },
    ],
  },
];

export const DEMO_CATEGORIES: { id: ItemCategory; labelKey: string }[] = [
  { id: 'electronics', labelKey: 'categories.electronics' },
  { id: 'accessories', labelKey: 'categories.accessories' },
  { id: 'books', labelKey: 'categories.books' },
  { id: 'keys', labelKey: 'categories.keys' },
  { id: 'bags', labelKey: 'categories.bags' },
  { id: 'other', labelKey: 'categories.other' },
];

const INITIAL_USERS: DemoUserRecord[] = [
  {
    id: 'usr-student-1',
    name: 'Aarav Sharma',
    email: 'aarav@campus.edu',
    password: 'Password123!',
    role: 'student',
    campusId: 'campus-north',
  },
  {
    id: 'usr-student-2',
    name: 'Diya Deshmukh',
    email: 'diya@campus.edu',
    password: 'Password123!',
    role: 'student',
    campusId: 'campus-central',
  },
  {
    id: 'usr-mod-1',
    name: 'Campus Security Desk',
    email: 'moderator@campus.edu',
    password: 'Password123!',
    role: 'moderator',
    campusId: 'campus-central',
  },
];

const SVG_PLACEHOLDER_BLUE =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="320" viewBox="0 0 480 320"><rect width="480" height="320" fill="#171b2d"/><rect x="90" y="64" width="300" height="192" rx="18" fill="#22273e" stroke="#ff488b" stroke-width="2"/><circle cx="240" cy="148" r="36" fill="#ff488b" fill-opacity="0.2" stroke="#ff488b" stroke-width="2"/><text x="240" y="226" text-anchor="middle" fill="#cbd2e8" font-family="monospace" font-size="14">DEMO ITEM PREVIEW</text></svg>',
  );

const SVG_PLACEHOLDER_PINK =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="320" viewBox="0 0 480 320"><rect width="480" height="320" fill="#171b2d"/><rect x="110" y="70" width="260" height="180" rx="18" fill="#22273e" stroke="#e33adb" stroke-width="2"/><rect x="160" y="110" width="160" height="80" rx="10" fill="#e33adb" fill-opacity="0.18" stroke="#e33adb" stroke-width="2"/><text x="240" y="226" text-anchor="middle" fill="#cbd2e8" font-family="monospace" font-size="14">DEMO FOUND PHOTO</text></svg>',
  );

const INITIAL_ITEMS: DemoItemRecord[] = [
  {
    id: 'item-lost-101',
    referenceCode: 'FND-L-101',
    type: 'lost',
    title: 'Silver Wireless Headphones in Hard Case',
    description: 'Over-ear silver noise-cancelling headphones inside a charcoal fabric zip case.',
    category: 'electronics',
    status: 'matched',
    campusId: 'campus-central',
    campusName: 'Central Library Complex',
    buildingId: 'bldg-lib',
    buildingName: 'Main Knowledge Library',
    floorId: 'fl-lib-2',
    floorName: 'Floor 2',
    roomId: 'rm-lib-204',
    roomName: 'Periodicals Wing',
    observedAt: '2026-12-21T14:30:00.000Z',
    createdAt: '2026-12-21T15:00:00.000Z',
    updatedAt: '2026-12-21T15:00:00.000Z',
    reporterId: 'usr-student-1',
    photoUrls: [SVG_PLACEHOLDER_BLUE],
    outdoorPin: {
      lat: 18.5204,
      lng: 73.8567,
      accuracyMeters: 12,
      source: 'manual_pin',
    },
    isDemo: true,
  },
  {
    id: 'item-found-201',
    referenceCode: 'FND-F-201',
    type: 'found',
    title: 'Noise-Cancelling Headphones (Charcoal Case)',
    description: 'Found on a desk near the window tables in Periodicals Wing.',
    category: 'electronics',
    status: 'matched',
    campusId: 'campus-central',
    campusName: 'Central Library Complex',
    buildingId: 'bldg-lib',
    buildingName: 'Main Knowledge Library',
    floorId: 'fl-lib-2',
    floorName: 'Floor 2',
    roomId: 'rm-lib-204',
    roomName: 'Periodicals Wing',
    observedAt: '2026-12-21T16:10:00.000Z',
    createdAt: '2026-12-21T16:25:00.000Z',
    updatedAt: '2026-12-21T16:25:00.000Z',
    reporterId: 'usr-student-2',
    photoUrls: [SVG_PLACEHOLDER_PINK],
    outdoorPin: {
      lat: 18.52055,
      lng: 73.85685,
      accuracyMeters: 8,
      source: 'gps',
    },
    locationPhotoUrl: SVG_PLACEHOLDER_PINK,
    privateDetail: 'Small scratch near left hinge and green guitar pick inside zipper pocket.',
    isDemo: true,
  },
  {
    id: 'item-found-202',
    referenceCode: 'FND-F-202',
    type: 'found',
    title: 'TI-84 Graphing Calculator',
    description: 'Black graphing calculator left beside power strip in Systems Lab.',
    category: 'electronics',
    status: 'open',
    campusId: 'campus-north',
    campusName: 'North Engineering Quad',
    buildingId: 'bldg-cs',
    buildingName: 'Turing Computer Science Hall',
    floorId: 'fl-cs-1',
    floorName: 'Floor 1',
    roomId: 'rm-cs-104',
    roomName: 'Room 104 · Systems Lab',
    observedAt: '2026-12-22T10:15:00.000Z',
    createdAt: '2026-12-22T10:30:00.000Z',
    updatedAt: '2026-12-22T10:30:00.000Z',
    reporterId: 'usr-student-2',
    photoUrls: [SVG_PLACEHOLDER_PINK],
    privateDetail: 'Initials etched faintly on back battery cover.',
    isDemo: true,
  },
  {
    id: 'item-lost-102',
    referenceCode: 'FND-L-102',
    type: 'lost',
    title: 'Brass Keyring with Bike Lock Key',
    description: 'Two silver keys and one brass padlock key on a woven navy lanyard.',
    category: 'keys',
    status: 'open',
    campusId: 'campus-south',
    campusName: 'South Innovation Hub',
    buildingId: 'bldg-hub',
    buildingName: 'Student Commons & Cafe',
    floorId: 'fl-hub-1',
    floorName: 'Ground Floor',
    roomId: 'rm-hub-03',
    roomName: 'Espresso Counter Seating',
    observedAt: '2026-12-22T09:00:00.000Z',
    createdAt: '2026-12-22T09:40:00.000Z',
    updatedAt: '2026-12-22T09:40:00.000Z',
    reporterId: 'usr-student-1',
    photoUrls: [SVG_PLACEHOLDER_BLUE],
    isDemo: true,
  },
];

export interface DemoAiJobRecord {
  jobId: string;
  reportId: string;
  status: 'queued' | 'processing' | 'done' | 'failed';
  pollCount: number;
  matchCount: number;
  errorMessage?: string;
  createdAt: string;
}

export interface DemoMatchRecord {
  matchId: string;
  lostReportId: string;
  foundItemId: string;
  rankingScore: number;
  status: 'suggested' | 'reviewing' | 'claimed' | 'dismissed';
  distanceMeters: number;
  signals: {
    imageSimilarity: number;
    textRelevance: number;
    locationCompatibility: number;
    temporalProximity: number;
  };
  signalExplanations: {
    channel: 'image' | 'text' | 'spatial' | 'temporal';
    score: number;
    summary: string;
  }[];
  isDemo: boolean;
}

const INITIAL_MATCHES: DemoMatchRecord[] = [
  {
    matchId: 'match-301',
    lostReportId: 'item-lost-101',
    foundItemId: 'item-found-201',
    rankingScore: 86,
    status: 'suggested',
    distanceMeters: 15,
    signals: {
      imageSimilarity: 84,
      textRelevance: 89,
      locationCompatibility: 95,
      temporalProximity: 88,
    },
    signalExplanations: [
      {
        channel: 'image',
        score: 84,
        summary:
          'Visual silhouette and charcoal carry-case shape align closely with the found photo.',
      },
      {
        channel: 'text',
        score: 89,
        summary: 'Both descriptions reference noise-cancelling headphones and a charcoal case.',
      },
      {
        channel: 'spatial',
        score: 95,
        summary: 'Reported in the same campus zone (Central Library Complex · Periodicals Wing).',
      },
      {
        channel: 'temporal',
        score: 88,
        summary: 'Found report timestamp occurred 1 hour 40 minutes after the lost observation.',
      },
    ],
    isDemo: true,
  },
  {
    matchId: 'match-302',
    lostReportId: 'item-lost-102',
    foundItemId: 'item-found-202',
    rankingScore: 41,
    status: 'reviewing',
    distanceMeters: 420,
    signals: {
      imageSimilarity: 32,
      textRelevance: 44,
      locationCompatibility: 38,
      temporalProximity: 68,
    },
    signalExplanations: [
      {
        channel: 'image',
        score: 32,
        summary: 'Low visual overlap between dark hardware silhouette and key cluster.',
      },
      {
        channel: 'text',
        score: 44,
        summary: 'Partial keyword overlap on dark metallic surface attributes.',
      },
      {
        channel: 'spatial',
        score: 38,
        summary: 'Located in a different campus quadrant (~420 m campus-zone separation).',
      },
      {
        channel: 'temporal',
        score: 68,
        summary: 'Observed within the same morning window (within 75 minutes).',
      },
    ],
    isDemo: true,
  },
];

export interface DemoDbState {
  users: DemoUserRecord[];
  items: DemoItemRecord[];
  uploads: Map<string, DemoUploadRecord>;
  aiJobs: Map<string, DemoAiJobRecord>;
  matches: DemoMatchRecord[];
  currentUserId: string | null;
  usedIdempotencyKeys: Set<string>;
}

function createInitialState(): DemoDbState {
  return {
    users: INITIAL_USERS.map((u) => ({ ...u })),
    items: INITIAL_ITEMS.map((i) => ({ ...i, photoUrls: [...i.photoUrls] })),
    uploads: new Map<string, DemoUploadRecord>(),
    aiJobs: new Map<string, DemoAiJobRecord>(),
    matches: INITIAL_MATCHES.map((m) => ({
      ...m,
      signals: { ...m.signals },
      signalExplanations: m.signalExplanations.map((e) => ({ ...e })),
    })),
    currentUserId: null,
    usedIdempotencyKeys: new Set<string>(),
  };
}

export const demoDb: DemoDbState = createInitialState();

export function resetDemoDb(): void {
  const fresh = createInitialState();
  demoDb.users = fresh.users;
  demoDb.items = fresh.items;
  demoDb.uploads = fresh.uploads;
  demoDb.aiJobs = fresh.aiJobs;
  demoDb.matches = fresh.matches;
  demoDb.currentUserId = fresh.currentUserId;
  demoDb.usedIdempotencyKeys = fresh.usedIdempotencyKeys;
}

export function resolveLocationNames(ids: {
  campusId: string;
  buildingId: string;
  floorId: string;
  roomId: string;
}) {
  const campus = DEMO_CAMPUSES.find((c) => c.id === ids.campusId);
  const building = campus?.buildings.find((b) => b.id === ids.buildingId);
  const floor = building?.floors.find((f) => f.id === ids.floorId);
  const room = floor?.rooms.find((r) => r.id === ids.roomId);

  if (!campus || !building || !floor || !room) {
    return null;
  }

  return {
    campusName: campus.name,
    buildingName: building.name,
    floorName: floor.name,
    roomName: room.name,
  };
}

export function canCurrentUserViewPreciseLocation(item: DemoItemRecord): boolean {
  if (!demoDb.currentUserId) {
    return false;
  }
  const viewer = demoDb.users.find((u) => u.id === demoDb.currentUserId);
  if (!viewer) {
    return false;
  }
  return item.reporterId === viewer.id || viewer.role === 'moderator' || viewer.role === 'admin';
}

/** Public-safe projection: omits contact info, private identifying details, and precise coordinates for unauthorized viewers. */
export function toPublicItem(item: DemoItemRecord) {
  const canViewPreciseLocation = canCurrentUserViewPreciseLocation(item);
  return {
    id: item.id,
    referenceCode: item.referenceCode,
    type: item.type,
    title: item.title,
    description: item.description,
    category: item.category,
    status: item.status,
    campusId: item.campusId,
    campusName: item.campusName,
    buildingId: item.buildingId,
    buildingName: item.buildingName,
    ...(canViewPreciseLocation
      ? {
          floorId: item.floorId,
          floorName: item.floorName,
          roomId: item.roomId,
          roomName: item.roomName,
          ...(item.outdoorPin ? { outdoorPin: item.outdoorPin } : {}),
          ...(item.locationPhotoUrl ? { locationPhotoUrl: item.locationPhotoUrl } : {}),
        }
      : {}),
    observedAt: item.observedAt,
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
    photoUrls: item.photoUrls,
    canViewPreciseLocation,
    hasPrivateVerificationNote: Boolean(item.privateDetail),
    isOwner: demoDb.currentUserId !== null && item.reporterId === demoDb.currentUserId,
    isDemo: item.isDemo,
  };
}
