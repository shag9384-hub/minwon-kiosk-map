export type Span = { start: number; end: number };

export type Kiosk = {
  slug: string;
  code: string;
  orgCode: string;
  manageNo: string;
  name: string;
  org: string;
  sido: string;
  sidoFull: string;
  sidoSlug: string;
  sigungu: string;
  sigunguSlug: string;
  address: string;
  detail: string;
  place: string;
  homepage: string;
  weekday: Span | null;
  holiday: Span | null;
  note: string;
  is24: boolean;
  weekend: boolean;
  night: boolean;
  late: boolean;
  fam: boolean;
  reg: boolean;
  docs: string[];
  docCount: number;
  barrier: {
    keypad: boolean;
    voice: boolean;
    screen: boolean;
    braille: boolean;
    earphone: boolean;
    tactile: boolean;
    zoom: boolean;
    wheelchair: boolean;
  };
  updated: string;
  detail_page: boolean;
};

export type Sigungu = {
  name: string;
  slug: string;
  count: number;
  is24: number;
  weekend: number;
  night: number;
  fam: number;
  reg: number;
};

export type Region = {
  name: string;
  fullName: string;
  slug: string;
  count: number;
  is24: number;
  weekend: number;
  night: number;
  fam: number;
  reg: number;
  sigungu: Sigungu[];
};

export type Meta = {
  source: string;
  sourceUrl: string;
  sourceFileUrl: string;
  certFileUrl: string;
  sourceDate: string;
  collectedAt: string;
  rawUpdatedMax: string;
  total: number;
  closed: number;
  detail: number;
  is24: number;
  weekend: number;
  night: number;
  late: number;
  fam: number;
  reg: number;
  withDocs: number;
  sidoCount: number;
  sigunguCount: number;
  withCoords: number;
  docNote: string;
};
