import type { Readable } from 'node:stream';
import type { NeedCategory } from '../utils/need-categories';

export interface RequestEvent {
  httpMethod: 'POST' | 'PUT'| 'GET' | 'DELETE' | 'OPTIONS';
  protocol: string;
  path: string;
  pathFragments: string[];
  queryStringParameters: { [key: string]: string };
  headers: { [key: string]: string };
  remoteAddress: string;
  rootPath: string;
  hasBody?: boolean;
  bodyStream: Readable;
}

export interface ResponseEvent {
  statusCode: number;
  headers?: { [key: string]: string };
  isBase64Encoded?: boolean;
  body?: string;
}

export type Worker = (event: RequestEvent, callback: (response: ResponseEvent) => void) => void | Promise<void>;

export interface PickedLocation {
  lat: number;
  lng: number;
  text: string;
}

export type GeoPoint = Pick<PickedLocation, 'lat' | 'lng'>;

export interface Translations {
  [k: string]: string;
}

export interface LocationsFilters {
  organisationId: string;
}

export interface NeedsFilters {
  locationId?: string;
  search?: string;
}

export interface FullAccess {
  id: string;
  all: true;
  translations?: boolean;
  code: string;
}

export interface OrganisationsAccess {
  id: string;
  organisationIds: string[];
  translations: boolean;
  code: string;
}

export interface LocationsAccess {
  id: string;
  locationIds: string[];
  translations: boolean;
  code: string;
}

export type Access = FullAccess | OrganisationsAccess | LocationsAccess;

export type AccessFilters = { code?: string; };

export interface NeedResource {
  id: string;
  locationId: string;
  name: string;
  /** timestamp in milliseconds */
  urgentUntil?: number;
  category?: NeedCategory;
}

/** What editors send, the server turns the flag into the end of the urgency */
export interface NeedInput extends Omit<NeedResource, 'category'> {
  urgent?: boolean;
  /** left out it stays as it is, null removes it */
  category?: NeedCategory | null;
}

export interface LocationResource {
  id: string;
  organisationId: string;
  name: string;
  location?: PickedLocation,
}

export interface OrganisationResource {
  id: string;
  name: string;
  description?: string;
}

export interface TranslationsResource {
  id: string;
  translations: Translations;
}

export type GeoLocationResource = LocationResource & { location: PickedLocation };

export type Organisation = OrganisationResource;

export type Location = LocationResource;

export interface Need extends NeedResource {
  originalName: string;
}

export type Translation = TranslationsResource;

export type CreateNeedResource = Omit<NeedResource, 'id'>;
export type CreateLocationResource = Omit<LocationResource, 'id'>;
export type CreateOrganisationResource = Omit<OrganisationResource, 'id'>;

export type Resources = 'locations' | 'organisations' | 'needs' | 'access' | 'translations';

export interface PathToType {
  organisations: Organisation;
  locations: Location;
  needs: Need;
  translations: Translation;
  access: Access;
}

export interface PathToResource {
  organisations: OrganisationResource;
  locations: LocationResource;
  needs: NeedInput;
  translations: TranslationsResource;
  access: Access;
}

export interface PathToFilters {
  organisations: Record<string, never>;
  locations: LocationsFilters;
  needs: NeedsFilters;
  translations: Record<string, never>;
  access: AccessFilters;
}

export interface ProviderResult<T> {
  result: T;
  modified: number;
}

export interface Provider {
  getOrganisations: () => Promise<ProviderResult<OrganisationResource[]>>;
  getOrganisation: (id: string) => Promise<ProviderResult<OrganisationResource | undefined>>;
  getLocations: (p?: LocationsFilters) => Promise<ProviderResult<LocationResource[]>>;
  getLocation: (id: string, language?: string) => Promise<ProviderResult<LocationResource | undefined>>;
  getNeeds: (p?: NeedsFilters, language?: string) => Promise<ProviderResult<Need[]>>;
  getNeed: (id: string, language?: string) => Promise<ProviderResult<Need | undefined>>;
  getTranslations: () => Promise<ProviderResult<TranslationsResource[]>>;
  getTranslation: (code: string) => Promise<ProviderResult<TranslationsResource>>;
  setTranslations: (translation: TranslationsResource) => Promise<void>;
  setOrganisation: (organisation: OrganisationResource) => Promise<void>;
  removeOrganisation: (id: string) => Promise<void>;
  setLocation: (location: LocationResource) => Promise<void>;
  removeLocation: (id: string) => Promise<void>;
  setNeed: (location: NeedResource) => Promise<void>;
  removeNeed: (id: string) => Promise<void>;
  getAccesses: (filters?: AccessFilters) => Promise<ProviderResult<Access[]>>;
  getAccess: (code: string) => Promise<ProviderResult<Access | undefined>>;
  setAccess: (access: Access) => Promise<void>;
  removeAccess: (code: string) => Promise<void>;
}
