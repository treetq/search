export interface Texte {
  id: number;
  aPage?: number;
  aPublication?: string;
  aSignature?: string;
  arabe?: string;
  fPage?: number;
  fPublication?: string;
  fSignature?: string;
  journal?: string;
  latin?: string;
  rectif?: string;
  refer?: string;
  ttype?: string;
  xaPubli?: string;
  xfPubli?: string;
  xJournal?: string;
  xNature?: string;
  aSommaire?: number;
  fSommaire?: number;
  ministere?: Ministere;
  nature?: Nature;
  sommaireFr?: Sommaire;
  sommaireAr?: Sommaire;
  linkedTextes?: Texte[];
}

export interface Ministere {
  id: number;
  aLibelle?: string;
  fLibelle?: string;
}

export interface Nature {
  id: number;
  aLibelle?: string;
  fLibelle?: string;
}

export interface Sommaire {
  id: number;
  som?: string;
}

export interface ALien {
  id: number;
  ancien: number;
  nouveau: number;
  lien?: string;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
}

export interface SearchCriteria {
  aPublication?: string;
  somAr?: string;
  somFr?: string;
  ref?: string;
  natureLibelle?: number;
  natureId?: number;
  ministereId?: number;
  minDate?: Date;
  maxDate?: Date;
  page?: number;
  size?: number;
  sort?: string;
}
