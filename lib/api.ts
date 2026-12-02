import { dedupeRequest } from "@/lib/api-request-cache";
import { apiBaseUrl } from "@/lib/carri-account";
import { apiFetch } from "@/lib/api/request";
import { getCsrfTokenFromCookie } from "@/lib/csrf-fetch";
import {
  isAuthorizationDeniedStatus,
  isSessionExpiredStatus,
} from "@/lib/api-auth-utils";
import { ApiError, getApiErrorCode } from "@/lib/api/errors";

export type PharmacySummary = {
  id: string;
  databaseId?: string;
  reference?: string;
  name: string;
  description?: string;
  isPublic?: boolean;
  devise?: string;
  role?: string;
  status?: string;
  email?: string;
  phoneNumber?: string;
  addressLine?: string;
  country?: string;
  countryId?: string;
  cityOrProvince?: string;
  cityOrProvinceId?: string;
  neighborhood?: string;
  street?: string;
  latitude?: string;
  longitude?: string;
  planName?: string;
  subscriptionStatus?: string;
  subscriptionExpiresAt?: string;
  subscriptionIsActive?: boolean;
  subscriptionIsTrialActive?: boolean;
  trialEndsAt?: string;
};

export type AccountProfile = {
  reference?: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
  dateJoined?: string;
  updatedAt?: string;
  avatarUrl?: string;
};

export type AccountSession = {
  authenticated: boolean;
  user: AccountProfile;
};

export type PharmacyActivity = {
  id: string;
  type: string;
  label: string;
  message: string;
  user?: string;
  createdAt?: string;
};

export type PharmacyAddress = {
  country?: string | number;
  countryId?: string;
  countryPhoneCode?: string;
  countryName?: string;
  cityOrProvince?: string | number;
  cityOrProvinceId?: string;
  cityOrProvinceName?: string;
  neighborhood?: string;
  street?: string;
  complementAdresse?: string;
  postalCode?: string;
  proximiteTransports?: string;
  formattedAddress?: string;
  latitude?: number | null;
  longitude?: number | null;
};

export type PharmacyDetail = {
  id?: number;
  reference?: string;
  ownerReference?: string;
  ownerFullName?: string;
  invitedByReference?: string | null;
  name?: string;
  slug?: string;
  email?: string;
  phoneNumber?: string;
  devise?: string;
  address?: PharmacyAddress;
  subscription?: unknown;
  isArchivedAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
};

export type UpdatePharmacyAddressInput = {
  country?: string;
  cityOrProvince?: string | number | null;
  neighborhood?: string;
  street?: string;
  complementAdresse?: string;
  postalCode?: string;
  proximiteTransports?: string;
  formattedAddress?: string;
};

export type UpdatePharmacyInput = {
  name?: string;
  email?: string;
  phoneNumber?: string;
  address?: UpdatePharmacyAddressInput;
};

// Largeurs supportées par le backend pour les rouleaux thermiques POS.
export type ReceiptPaperWidth = 58 | 80;

export type PharmacyGeneralSettings = {
  receiptPaperWidth: ReceiptPaperWidth;
  isPublic: boolean;
};

export type UpdatePharmacyGeneralSettingsInput = {
  receiptPaperWidth?: ReceiptPaperWidth;
  isPublic?: boolean;
};

export type CreatePharmacyInput = {
  name: string;
  email?: string;
  phoneNumber?: string;
  devise?: string;
  country: string;
  cityOrProvince?: string;
  street?: string;
  neighborhood?: string;
  // Code de parrainage facultatif : référence publique USXXXXXXXX du parrain,
  // et non son identifiant. Le champ est immuable après la création.
  invitedBy?: string;
};

export type PharmacyLegalDocumentType =
  | "RCCM"
  | "ID_NAT"
  | "NIF"
  | "PHARMACY_LICENSE"
  | "OPERATING_LICENSE"
  | "PHARMACIST_LICENSE"
  | "TAX_DOCUMENT"
  | "OTHER";

export type PharmacyLegalDocumentVerificationStatus =
  | "PENDING"
  | "VERIFIED"
  | "REJECTED"
  | "EXPIRED";

export type PharmacyLegalDocument = {
  id: number;
  pharmacy: string;
  document_type: PharmacyLegalDocumentType;
  document_type_display: string;
  title: string;
  document_number: string;
  file: string;
  issued_at: string | null;
  expires_at: string | null;
  issuing_authority: string;
  verification_status: PharmacyLegalDocumentVerificationStatus;
  verification_status_display: string;
  verification_note: string;
  verified_at: string | null;
  verified_by: string | null;
  is_active: boolean;
  is_expired: boolean;
  created_at: string;
  updated_at: string;
};

export type CreatePharmacyLegalDocumentInput = {
  document_type: PharmacyLegalDocumentType;
  title?: string;
  document_number?: string;
  file: File;
  issued_at?: string;
  expires_at?: string;
  issuing_authority?: string;
};

export type UpdatePharmacyLegalDocumentInput = {
  title?: string;
  document_number?: string;
  file?: File;
  issued_at?: string;
  expires_at?: string;
  issuing_authority?: string;
  is_active?: boolean;
};

export type ProductSummary = {
  reference: string;
  pharmacyReference: string;
  name: string;
  description?: string;
  form?: string;
  targetGender?: string;
  targetAgeGroup?: string;
  therapeuticCategory?: string;
  strength?: string;
  package?: string;
  salePrice: number;
  purchasePrice?: number;
  currentStock: number;
  createdDate?: string | null;
  expirationDate?: string | null;
  createdAt?: string;
  updatedAt?: string;
};

export type PaginatedProducts = {
  count: number;
  next: string | null;
  previous: string | null;
  results: ProductSummary[];
};

export type ProductFilters = {
  search?: string;
  reference?: string;
  name?: string;
  form?: string;
  targetGender?: string;
  targetAgeGroup?: string;
  therapeuticCategory?: string;
  strength?: string;
  package?: string;
  stockStatus?: string;
  minStock?: string;
  maxStock?: string;
  minSalePrice?: string;
  maxSalePrice?: string;
  minPurchasePrice?: string;
  maxPurchasePrice?: string;
  createdFrom?: string;
  createdTo?: string;
  updatedFrom?: string;
  updatedTo?: string;
  ordering?: string;
  page?: string;
};

export type FilterOption = {
  value: string;
  label: string;
};

export type ProductFilterOptions = {
  forms: FilterOption[];
  targetGenders: FilterOption[];
  targetAgeGroups: FilterOption[];
  therapeuticCategories: FilterOption[];
  stockStatuses: FilterOption[];
  orderings: FilterOption[];
};

export type PharmacyPermissions = {
  pharmacy_view?: boolean;
  pharmacy_update?: boolean;
  pharmacy_delete?: boolean;
  member_view?: boolean;
  member_invite?: boolean;
  member_update?: boolean;
  member_suspend?: boolean;
  member_delete?: boolean;
  member_manage_permissions?: boolean;
  product_view?: boolean;
  product_create?: boolean;
  product_update?: boolean;
  product_delete?: boolean;
  product_export_pdf?: boolean;
  product_export_excel?: boolean;
  stock_view?: boolean;
  stock_adjust?: boolean;
  stock_transfer?: boolean;
  sale_view?: boolean;
  sale_create?: boolean;
  sale_payment_create?: boolean;
  sale_cancel?: boolean;
  subscription_pay?: boolean;
  report_view?: boolean;
  report_export?: boolean;
  report_financial_view?: boolean;
  report_staff_view?: boolean;
  report_ai_view?: boolean;
  pharmacy_legal_document_view?: boolean;
  pharmacy_legal_document_manage?: boolean;
  general_settings_view?: boolean;
  general_settings_update?: boolean;
};

export type PharmacyMemberRole = "OWNER" | "MANAGER" | "PHARMACIST" | "EMPLOYEE";

export type MemberCandidate = {
  reference: string;
  email: string;
  displayName: string;
};

export type CreateMemberInvitationPayload = {
  userReference: string;
  role: Exclude<PharmacyMemberRole, "OWNER">;
};

export type PharmacyMemberInvitationStatus =
  | "PENDING"
  | "ACCEPTED"
  | "DECLINED"
  | "REVOKED"
  | "EXPIRED";

export type PharmacyMemberInvitationPreview = {
  pharmacyName: string;
  invitedEmail: string;
  currentUserEmail: string;
  role: Exclude<PharmacyMemberRole, "OWNER">;
  roleDisplay: string;
  status: PharmacyMemberInvitationStatus;
  expiresAt: string;
  isCurrentUser: boolean;
};

export type PharmacyMemberInvitation = {
  id: number;
  pharmacy: string;
  invitedUserReference: string;
  invitedUserDisplayName: string;
  invitedEmail: string;
  invitedBy: string;
  invitedByEmail: string;
  role: Exclude<PharmacyMemberRole, "OWNER">;
  status: PharmacyMemberInvitationStatus;
  expiresAt: string;
  acceptedBy: string | null;
  acceptedByEmail: string | null;
  acceptedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type PharmacyMember = {
  id: number;
  pharmacy: string;
  user: string;
  userEmail?: string;
  userFullName?: string;
  role: PharmacyMemberRole;
  isSuspended: boolean;
  permissions: PharmacyPermissions;
  joinedAt?: string;
};

export type UpdatePharmacyMemberInput = {
  role?: PharmacyMemberRole;
  isSuspended?: boolean;
};

export type CountryOption = {
  id: number;
  name: string;
  iso2: string;
  phoneCode: string;
};

export type CityOrProvinceOption = {
  id: number;
  country: number;
  countryPhoneCode: string;
  name: string;
  code?: string;
};

export type PublicPharmacyFilters = {
  search?: string;
  reference?: string;
  name?: string;
  country?: string;
  cityOrProvince?: string;
  neighborhood?: string;
  hasEmail?: string;
  hasPhone?: string;
  ordering?: string;
  page?: string;
};

export type PaginatedPublicPharmacies = {
  count: number;
  next: string | null;
  previous: string | null;
  results: PharmacySummary[];
};

export type PublicPharmacyFilterOptions = {
  countries: FilterOption[];
  citiesOrProvinces: (FilterOption & { country?: string; countryName?: string })[];
  neighborhoods: FilterOption[];
  orderings: FilterOption[];
};

type UnknownRecord = Record<string, unknown>;

// Erreur levée quand la session est invalidée (token absent, expiré ou refusé).
export class ApiAuthError extends Error {
  constructor() {
    super("Votre session a expiré. Veuillez vous reconnecter.");
    this.name = "ApiAuthError";
  }
}

export class ApiAuthorizationError extends Error {
  constructor() {
    super("Vous n'avez pas l'autorisation d'effectuer cette action.");
    this.name = "ApiAuthorizationError";
  }
}

type AuthenticatedFetchOptions = {
  preserveErrorStatuses?: number[];
};

export async function authenticatedFetch(
  input: RequestInfo,
  init?: RequestInit,
  options?: AuthenticatedFetchOptions,
): Promise<Response> {
  const headers = new Headers(init?.headers);
  headers.delete("Authorization");
  const method = (init?.method || "GET").toUpperCase();
  if (["POST", "PUT", "PATCH", "DELETE"].includes(method)) {
    const csrfToken = getCsrfTokenFromCookie();
    if (csrfToken) {
      headers.set("X-Kisinet-CSRF", csrfToken);
    }
  }

  const response = await apiFetch(input, {
    ...init,
    headers,
  });

  if (isAuthorizationDeniedStatus(response.status) && !options?.preserveErrorStatuses?.includes(response.status)) {
    throw new ApiAuthorizationError();
  }

  if (isSessionExpiredStatus(response.status)) {
    throw new ApiAuthError();
  }

  return response;
}

function getText(value: unknown) {
  return typeof value === "string" && value.trim() ? value : undefined;
}

function getRecord(value: unknown): UnknownRecord | null {
  return value && typeof value === "object" ? (value as UnknownRecord) : null;
}

function normalizePharmacy(item: UnknownRecord): PharmacySummary {
  const id = item.reference ?? item.id ?? item.pk;
  const databaseId = item.id ?? item.pk;
  const name = item.name ?? item.title ?? "Pharmacie sans nom";
  const address = getRecord(item.adresse);
  const country = getRecord(address?.country);
  const cityOrProvince = getRecord(address?.city_or_province);
  const subscription = getRecord(item.subscription);
  const addressParts = [
    getText(address?.formatted_address),
    getText(address?.street),
    getText(address?.neighborhood),
    getText(cityOrProvince?.name),
    getText(country?.name),
  ].filter(Boolean);

  return {
    id: String(id),
    databaseId:
      databaseId === undefined || databaseId === null ? undefined : String(databaseId),
    reference: getText(item.reference) ?? String(id),
    name: String(name),
    description: getText(item.description),
    isPublic: item.is_public === undefined ? undefined : Boolean(item.is_public),
    devise: getText(item.devise) ?? "USD",
    role: getText(item.role),
    status: getText(item.status) ?? getText(subscription?.status),
    email: getText(item.email),
    phoneNumber: getText(item.phone_number),
    addressLine: addressParts.join(", ") || undefined,
    country: getText(country?.name),
    countryId: country?.id === undefined ? undefined : String(country.id),
    cityOrProvince: getText(cityOrProvince?.name),
    cityOrProvinceId:
      cityOrProvince?.id === undefined ? undefined : String(cityOrProvince.id),
    neighborhood: getText(address?.neighborhood),
    street: getText(address?.street),
    latitude: address?.latitude === undefined || address?.latitude === null ? undefined : String(address.latitude),
    longitude: address?.longitude === undefined || address?.longitude === null ? undefined : String(address.longitude),
    planName: getText(subscription?.plan_name) ?? getText(subscription?.plan_code),
    subscriptionStatus: getText(subscription?.status),
    subscriptionExpiresAt: getText(subscription?.expires_at),
    subscriptionIsActive: subscription?.is_active === undefined ? undefined : Boolean(subscription.is_active),
    subscriptionIsTrialActive: subscription?.is_trial_active === undefined ? undefined : Boolean(subscription.is_trial_active),
    trialEndsAt: getText(subscription?.trial_ends_at),
  };
}

function normalizeAccountProfile(item: UnknownRecord): AccountProfile {
  return {
    reference: getText(item.reference),
    email: getText(item.email),
    firstName: getText(item.first_name),
    lastName: getText(item.last_name),
    phoneNumber: getText(item.phone_number),
    dateJoined: getText(item.date_joined),
    updatedAt: getText(item.updated_at),
    avatarUrl: getText(item.avatar_url),
  };
}

function normalizePharmacyActivity(item: UnknownRecord): PharmacyActivity {
  const type = getText(item.type) || "ACTIVITY";

  return {
    id: String(item.id || item.created_at || type),
    type,
    label: type.replaceAll("_", " "),
    message: getText(item.message) || "Activité enregistrée.",
    user: getText(item.user),
    createdAt: getText(item.created_at),
  };
}

function normalizePharmacyDetail(item: UnknownRecord): PharmacyDetail {
  const address = getRecord(item.adresse);
  const country = address?.country;
  const cityOrProvince = address?.city_or_province;
  const countryRecord = getRecord(country);
  const cityOrProvinceRecord = getRecord(cityOrProvince);
  const countryPhoneCode =
    getText(countryRecord?.phone_code) ||
    (country === undefined || country === null ? undefined : String(country));
  const cityOrProvinceId =
    cityOrProvinceRecord?.id === undefined || cityOrProvinceRecord?.id === null
      ? cityOrProvince === undefined || cityOrProvince === null
        ? undefined
        : String(cityOrProvince)
      : String(cityOrProvinceRecord.id);

  return {
    id:
      item.id === undefined || item.id === null ? undefined : Number(item.id),
    reference: getText(item.reference),
    ownerReference: getText(item.owner_reference),
    ownerFullName: getText(item.owner_full_name),
    invitedByReference:
      item.invited_by_reference === null ? null : getText(item.invited_by_reference),
    name: getText(item.name),
    slug: getText(item.slug),
    email: getText(item.email),
    phoneNumber: getText(item.phone_number),
    devise: getText(item.devise),
    address: address
      ? {
          country: countryPhoneCode,
          countryId:
            countryRecord?.id === undefined || countryRecord?.id === null
              ? undefined
              : String(countryRecord.id),
          countryPhoneCode,
          countryName: getText(countryRecord?.name),
          cityOrProvince: cityOrProvinceId,
          cityOrProvinceId,
          cityOrProvinceName: getText(cityOrProvinceRecord?.name),
          neighborhood: getText(address.neighborhood),
          street: getText(address.street),
          complementAdresse: getText(address.complement_adresse),
          postalCode: getText(address.postal_code),
          proximiteTransports: getText(address.proximite_transports),
          formattedAddress: getText(address.formatted_address),
          latitude:
            address.latitude === undefined || address.latitude === null
              ? null
              : Number(address.latitude),
          longitude:
            address.longitude === undefined || address.longitude === null
              ? null
              : Number(address.longitude),
        }
      : undefined,
    subscription: item.subscription,
    isArchivedAt: getText(item.is_archived_at) ?? null,
    createdAt: getText(item.created_at),
    updatedAt: getText(item.updated_at),
  };
}

function normalizePharmacyGeneralSettings(item: UnknownRecord): PharmacyGeneralSettings {
  const width = Number(item.receipt_paper_width);

  // Repli défensif : l'API valide déjà 58/80, mais l'UI garde 80 si une
  // réponse inattendue arrive afin de ne pas rendre le formulaire incohérent.
  return {
    receiptPaperWidth: width === 58 ? 58 : 80,
    isPublic: item.is_public === true,
  };
}

function normalizeProduct(item: UnknownRecord): ProductSummary {
  const reference = item.reference ?? item.id ?? item.pk;

  return {
    reference: String(reference),
    pharmacyReference: String(item.pharmacy_reference || ""),
    name: String(item.name || "Produit sans nom"),
    description:
      getText(item.description) ??
      getText(item.product_description) ??
      getText(item.short_description) ??
      getText(item.details),
    form: getText(item.form),
    targetGender: getText(item.target_gender),
    targetAgeGroup: getText(item.target_age_group),
    therapeuticCategory: getText(item.therapeutic_category),
    strength: getText(item.strength),
    package: getText(item.package),
    salePrice: Number(item.sale_price || 0),
    purchasePrice:
      item.purchase_price === null || item.purchase_price === undefined
        ? undefined
        : Number(item.purchase_price || 0),
    currentStock: Number(item.current_stock || 0),
    createdDate: getText(item.created_date),
    expirationDate: getText(item.expiration_date),
    createdAt: getText(item.created_at),
    updatedAt: getText(item.updated_at),
  };
}

function normalizePharmacyLegalDocument(item: UnknownRecord): PharmacyLegalDocument {
  return {
    id: Number(item.id) || 0,
    pharmacy: String(item.pharmacy || ""),
    document_type: (item.document_type as PharmacyLegalDocumentType) || "OTHER",
    document_type_display: String(item.document_type_display || ""),
    title: String(item.title || ""),
    document_number: String(item.document_number || ""),
    file: String(item.file || ""),
    issued_at: getText(item.issued_at) ?? null,
    expires_at: getText(item.expires_at) ?? null,
    issuing_authority: String(item.issuing_authority || ""),
    verification_status:
      (item.verification_status as PharmacyLegalDocumentVerificationStatus) || "PENDING",
    verification_status_display: String(item.verification_status_display || ""),
    verification_note: String(item.verification_note || ""),
    verified_at: getText(item.verified_at) ?? null,
    verified_by: getText(item.verified_by) ?? null,
    is_active: Boolean(item.is_active),
    is_expired: Boolean(item.is_expired),
    created_at: String(item.created_at || ""),
    updated_at: String(item.updated_at || ""),
  };
}

function normalizePharmacyMember(item: UnknownRecord): PharmacyMember {
  const permissions = getRecord(item.permissions) || {};

  return {
    id: Number(item.id),
    pharmacy: String(item.pharmacy || ""),
    user: String(item.user || ""),
    userEmail: getText(item.user_email),
    userFullName: getText(item.user_full_name),
    role: String(item.role || "EMPLOYEE") as PharmacyMemberRole,
    isSuspended: Boolean(item.is_suspended),
    permissions: Object.fromEntries(
      Object.entries(permissions).map(([key, value]) => [key, Boolean(value)]),
    ) as PharmacyPermissions,
    joinedAt: getText(item.joined_at),
  };
}

function normalizeMemberCandidate(item: UnknownRecord): MemberCandidate {
  return {
    reference: String(item.reference || ""),
    email: String(item.email || ""),
    displayName: String(item.display_name || item.email || ""),
  };
}

function normalizePharmacyMemberInvitationPreview(item: UnknownRecord): PharmacyMemberInvitationPreview {
  return {
    pharmacyName: String(item.pharmacy_name || ""),
    invitedEmail: String(item.invited_email || ""),
    currentUserEmail: String(item.current_user_email || ""),
    role: String(item.role || "EMPLOYEE") as Exclude<PharmacyMemberRole, "OWNER">,
    roleDisplay: String(item.role_display || item.role || ""),
    status: String(item.status || "PENDING") as PharmacyMemberInvitationStatus,
    expiresAt: String(item.expires_at || ""),
    isCurrentUser: Boolean(item.is_current_user),
  };
}

function normalizePharmacyMemberInvitation(item: UnknownRecord): PharmacyMemberInvitation {
  return {
    id: Number(item.id),
    pharmacy: String(item.pharmacy || ""),
    invitedUserReference: String(item.invited_user_reference || ""),
    invitedUserDisplayName: String(item.invited_user_display_name || item.invited_email || ""),
    invitedEmail: String(item.invited_email || ""),
    invitedBy: String(item.invited_by || ""),
    invitedByEmail: String(item.invited_by_email || ""),
    role: String(item.role || "EMPLOYEE") as Exclude<PharmacyMemberRole, "OWNER">,
    status: String(item.status || "PENDING") as PharmacyMemberInvitationStatus,
    expiresAt: String(item.expires_at || ""),
    acceptedBy: item.accepted_by === null || item.accepted_by === undefined ? null : String(item.accepted_by),
    acceptedByEmail: getText(item.accepted_by_email) ?? null,
    acceptedAt: getText(item.accepted_at) ?? null,
    createdAt: String(item.created_at || ""),
    updatedAt: String(item.updated_at || ""),
  };
}

function normalizeFilterOptions(data: unknown): ProductFilterOptions {
  const record = getRecord(data) || {};

  return {
    forms: normalizeOptions(record.forms),
    targetGenders: normalizeOptions(record.target_genders),
    targetAgeGroups: normalizeOptions(record.target_age_groups),
    therapeuticCategories: normalizeOptions(record.therapeutic_categories),
    stockStatuses: normalizeOptions(record.stock_statuses),
    orderings: normalizeOptions(record.orderings),
  };
}

function normalizePublicPharmacyFilterOptions(data: unknown): PublicPharmacyFilterOptions {
  const record = getRecord(data) || {};

  return {
    countries: normalizeOptions(record.countries),
    citiesOrProvinces: normalizeOptionsWithMeta(record.cities_or_provinces),
    neighborhoods: normalizeOptions(record.neighborhoods),
    orderings: normalizeOptions(record.orderings),
  };
}

function normalizeOptions(value: unknown): FilterOption[] {
  const rows = Array.isArray(value) ? value : [];

  return rows
    .filter((item: unknown): item is UnknownRecord => Boolean(item) && typeof item === "object")
    .map((item) => ({
      value: String(item.value || ""),
      label: String(item.label || item.value || ""),
    }))
    .filter((option) => option.value && option.label);
}

function normalizeOptionsWithMeta(
  value: unknown,
): (FilterOption & { country?: string; countryName?: string })[] {
  const rows = Array.isArray(value) ? value : [];

  return rows
    .filter((item: unknown): item is UnknownRecord => Boolean(item) && typeof item === "object")
    .map((item) => ({
      value: String(item.value || ""),
      label: String(item.label || item.value || ""),
      country: item.country === undefined || item.country === null ? undefined : String(item.country),
      countryName: getText(item.country_name),
    }))
    .filter((option) => option.value && option.label);
}

export async function getUserPharmacies(): Promise<PharmacySummary[]> {
  // API reelle du backend Kisinet: GET /api/pharmacies/
  return dedupeRequest("GET:/api/pharmacies/", async () => {
    const response = await authenticatedFetch(apiBaseUrl.replace(/\/$/, "") + "/api/pharmacies/", {
      cache: "no-store",
      headers: {
        Accept: "application/json",
      },
    });

    if (!response.ok) {
      let message = "Impossible de charger vos pharmacies.";

      try {
        const data = await response.json();
        if (typeof data.detail === "string") {
          message = data.detail;
        }
      } catch {
        // Le backend peut parfois renvoyer une reponse non JSON.
      }

      throw new Error(message);
    }

    const responseText = await response.text();
    if (!responseText.trim()) {
      return [];
    }

    const data = JSON.parse(responseText);
    const rows = Array.isArray(data) ? data : Array.isArray(data.results) ? data.results : [];

    return rows
      .filter((item: unknown): item is UnknownRecord => Boolean(item) && typeof item === "object")
      .map(normalizePharmacy)
      .filter((pharmacy: PharmacySummary) => Boolean(pharmacy.id));
  });
}

async function fetchApiJson<T>(path: string, fallbackMessage: string): Promise<T> {
  return dedupeRequest("GET:" + path, async () => {
    const response = await authenticatedFetch(apiBaseUrl.replace(/\/$/, "") + path, {
      cache: "no-store",
      headers: {
        Accept: "application/json",
      },
    }, { preserveErrorStatuses: [403] });

    const responseText = await response.text();
    const data = parseJsonResponse(responseText);

    if (!response.ok) {
      throw new ApiError(getApiErrorMessage(data, fallbackMessage), getApiErrorCode(data), response.status);
    }

    return data as T;
  });
}

async function fetchPublicApiJson<T>(path: string, fallbackMessage: string): Promise<T> {
  return dedupeRequest("public:GET:" + path, async () => {
    const response = await apiFetch(apiBaseUrl.replace(/\/$/, "") + path, {
      cache: "no-store",
      headers: {
        Accept: "application/json",
      },
    });

    const responseText = await response.text();
    const data = parseJsonResponse(responseText);

    if (!response.ok) {
      throw new Error(getApiErrorMessage(data, fallbackMessage));
    }

    return data as T;
  });
}

async function postApiJson<T>(path: string, fallbackMessage: string): Promise<T> {
  const response = await authenticatedFetch(apiBaseUrl.replace(/\/$/, "") + path, {
    method: "POST",
    cache: "no-store",
    headers: {
      Accept: "application/json",
    },
  });

  const responseText = await response.text();
  const data = parseJsonResponse(responseText);

  if (!response.ok) {
    throw new ApiError(getApiErrorMessage(data, fallbackMessage), getApiErrorCode(data), response.status);
  }

  return data as T;
}

async function postJson<T>(
  path: string,
  fallbackMessage: string,
  body?: unknown,
  options?: AuthenticatedFetchOptions,
): Promise<T> {
  const response = await authenticatedFetch(apiBaseUrl.replace(/\/$/, "") + path, {
    method: "POST",
    cache: "no-store",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  }, { preserveErrorStatuses: [403, ...(options?.preserveErrorStatuses || [])] });

  const responseText = await response.text();
  const data = parseJsonResponse(responseText);

  if (!response.ok) {
    throw new ApiError(getApiErrorMessage(data, fallbackMessage), getApiErrorCode(data), response.status);
  }

  return data as T;
}

async function sendApiJson<T>(
  path: string,
  method: "PATCH" | "PUT" | "DELETE",
  fallbackMessage: string,
  body?: unknown,
): Promise<T> {
  const headers: HeadersInit = {
    Accept: "application/json",
  };

  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  const response = await authenticatedFetch(apiBaseUrl.replace(/\/$/, "") + path, {
    method,
    cache: "no-store",
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  }, { preserveErrorStatuses: [403] });

  const responseText = await response.text();
  const data = parseJsonResponse(responseText);

  if (!response.ok) {
    throw new ApiError(getApiErrorMessage(data, fallbackMessage), getApiErrorCode(data), response.status);
  }

  return data as T;
}

export async function getPublicPharmacies(
  filters: PublicPharmacyFilters = {},
): Promise<PaginatedPublicPharmacies> {
  const params = new URLSearchParams();
  appendFilter(params, "search", filters.search);
  appendFilter(params, "reference", filters.reference);
  appendFilter(params, "name", filters.name);
  appendFilter(params, "country", filters.country);
  appendFilter(params, "city_or_province", filters.cityOrProvince);
  appendFilter(params, "neighborhood", filters.neighborhood);
  appendFilter(params, "has_email", filters.hasEmail);
  appendFilter(params, "has_phone", filters.hasPhone);
  appendFilter(params, "ordering", filters.ordering);
  appendFilter(params, "page", filters.page);

  const path = "/api/pharmacies/public" + (params.size ? "?" + params.toString() : "");
  const data = await fetchPublicApiJson<unknown>(
    path,
    "Impossible de charger les pharmacies publiques.",
  );
  const dataRecord = getRecord(data);
  const rows: unknown[] = Array.isArray(data)
    ? data
    : Array.isArray(dataRecord?.results)
      ? dataRecord.results
      : [];
  const results = rows
    .filter((item: unknown): item is UnknownRecord => Boolean(item) && typeof item === "object")
    .map(normalizePharmacy)
    .filter((pharmacy: PharmacySummary) => Boolean(pharmacy.id));

  return {
    count: Number(dataRecord?.count ?? results.length),
    next: getText(dataRecord?.next) || null,
    previous: getText(dataRecord?.previous) || null,
    results,
  };
}

export async function getPublicPharmacyByReference(
  reference: string,
): Promise<PharmacySummary | null> {
  const data = await getPublicPharmacies({
    reference,
    page: "1",
  });
  const normalizedReference = reference.trim().toUpperCase();

  return (
    data.results.find(
      (pharmacy) => pharmacy.reference?.toUpperCase() === normalizedReference,
    ) ||
    data.results.find((pharmacy) => pharmacy.id.toUpperCase() === normalizedReference) ||
    null
  );
}

export async function getPublicPharmacyFilterOptions(): Promise<PublicPharmacyFilterOptions> {
  const data = await fetchPublicApiJson<unknown>(
    "/api/pharmacies/public/filter-options",
    "Impossible de charger les filtres pharmacies.",
  );

  return normalizePublicPharmacyFilterOptions(data);
}

export async function getAccountProfile(): Promise<AccountProfile> {
  const data = await fetchApiJson<unknown>(
    "/api/accounts/me/",
    "Impossible de charger votre profil.",
  );

  return normalizeAccountProfile((data || {}) as UnknownRecord);
}

export async function getAccountSession(): Promise<AccountSession> {
  const data = await fetchApiJson<unknown>(
    "/api/accounts/session/",
    "Impossible de vérifier votre session.",
  );
  const record = getRecord(data) || {};
  const userRecord = getRecord(record.user) || {};

  return {
    authenticated: Boolean(record.authenticated),
    user: normalizeAccountProfile(userRecord),
  };
}

export async function getPharmacyActivity(pharmacyId: string): Promise<PharmacyActivity[]> {
  const data = await fetchApiJson<unknown>(
    "/api/pharmacies/" + pharmacyId + "/activity/",
    "Impossible de charger l'historique de la pharmacie.",
  );
  const rows = Array.isArray(data) ? data : [];

  return rows
    .filter((item: unknown): item is UnknownRecord => Boolean(item) && typeof item === "object")
    .map(normalizePharmacyActivity);
}

export async function getCountries(): Promise<CountryOption[]> {
  const data = await fetchApiJson<unknown[] | { results?: unknown[] }>(
    "/api/pharmacies/countries/",
    "Impossible de charger les pays.",
  );
  const rows: unknown[] = Array.isArray(data)
    ? data
    : Array.isArray((data as { results?: unknown[] }).results)
      ? (data as { results?: unknown[] }).results!
      : [];

  return rows
    .filter((item: unknown): item is UnknownRecord => Boolean(item) && typeof item === "object")
    .map((item) => ({
      id: Number(item.id),
      name: String(item.name || ""),
      iso2: String(item.iso2 || ""),
      phoneCode: String(item.phone_code || ""),
    }))
    .filter((country) => country.id && country.name && country.phoneCode)
    .filter((country, index, list) => list.findIndex((item) => item.phoneCode === country.phoneCode) === index);
}

// Option de devise issue de l'API publique des devises. Le code ISO (ex. "CDF",
// "USD") est utilisé comme valeur stockée dans la pharmacie (`devise`).
export type CurrencyOption = {
  code: string;
  label: string;
  value: string;
};

// Liste les devises via l'endpoint public `GET /api/paiements/currencies/`.
// L'endpoint est public (AllowAny) : on utilise `fetchPublicApiJson` pour éviter
// d'exiger un jeton d'authentification. Aucune devise n'est codée en dur côté
// frontend ; la source de vérité est la base backend (table Currency).
export async function getCurrencies(): Promise<CurrencyOption[]> {
  const data = await fetchPublicApiJson<unknown[] | { results?: unknown[] }>(
    "/api/paiements/currencies/",
    "Impossible de charger les devises.",
  );

  const rows: unknown[] = Array.isArray(data)
    ? data
    : Array.isArray((data as { results?: unknown[] }).results)
      ? (data as { results?: unknown[] }).results!
      : [];

  return rows
    .filter((item: unknown): item is UnknownRecord => Boolean(item) && typeof item === "object")
    .map((item) => {
      const code = String(item.code || "");
      const name = String(item.name || code);
      return {
        code,
        label: name ? `${code} — ${name}` : code,
        value: code,
      };
    })
    .filter((currency) => Boolean(currency.code));
}

export type PharmacyPlanFeature = {
  label: string;
  enabled: boolean;
};

export type PharmacyPlanDuration = {
  durationMonths: number;
  label: string;
  discountPercentage: number;
  totalAmount: string;
};

export type PharmacyPlanAnalysisCredits = {
  enabled: boolean;
  label: string;
  monthlyAnalysisCredits: number;
  perUserMonthlyAnalysisCredits: number;
  multiplyByDurationMonths: boolean;
  unusedCreditsExpire: boolean;
  periodScope: string;
};

export type PharmacyPlan = {
  id: number;
  code: string;
  name: string;
  description: string;
  priceMonthly?: string;
  currency?: string;
  maxUsers: number | null;
  maxBranches: number | null;
  unlimitedUsers: boolean;
  unlimitedProducts: boolean;
  unlimitedBranches: boolean;
  features: PharmacyPlanFeature[];
  durations: PharmacyPlanDuration[];
  analysisCredits?: PharmacyPlanAnalysisCredits;
  highlighted?: boolean;
  // --- Champs facturation par siege (seat-based) ---
  // Renvoyes par l'API publique `/api/paiements/pharmacy-plans/`.
  version?: number;
  pricePerUserMonth?: string;
  includedAiCreditPerUserMonth?: number;
  minBillableUsers?: number;
  currencyId?: number;
  isActive?: boolean;
  featuresMap?: Record<string, boolean>;
  createdAt?: string;
  updatedAt?: string;
};

export type PharmacySubscriptionPayment = {
  id: number;
  pharmacyReference?: string;
  planCode: string;
  durationMonths: number;
  amount: string;
  currency: string;
  status: string;
  paidAt?: string | null;
  reference: string;
  orderId: string;
  providerReference?: string;
  createdAt?: string;
};

export type PharmacySubscriptionStatus = {
  pharmacyReference: string;
  planCode: string;
  planName: string;
  status: string;
  effectiveStatus: string;
  periodType: "TRIAL" | "PAID" | "FREE_ACCESS" | "";
  durationMonths: number;
  commercialDurationMonths: number | null;
  commercialDurationDays: number | null;
  durationDays: number | null;
  startsAt: string | null;
  expiresAt: string | null;
  daysRemaining: number;
  lastConfirmedPayment: {
    confirmedAt: string | null;
    amount: string;
    currency: string;
  } | null;
};

export type AgregateurSubscriptionCheckout = {
  checkoutUrl: string;
  providerCode: "OPTGATEWAY" | "MAISHAPAY";
  providerTransactionReference: string;
  paymentStatus: string;
  payment: PharmacySubscriptionPayment;
  subscription?: unknown;
};

export type PayInProviderCode = "OPTGATEWAY" | "MAISHAPAY";
export type MaishaPayPayInDetails = {
  paymentChannel: "MOBILEMONEY" | "CARD";
  phoneNumber: string;
  operator?: string;
  cardProvider?: "VISA" | "MASTERCARD" | "AMERICAN EXPRESS";
};

export function getSafeOPTGatewayCheckoutUrl(value: string): string {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.hostname !== "pay.optgateway.com" || url.username || url.password) {
      throw new Error("URL de paiement sécurisée inattendue.");
    }
    return url.toString();
  } catch {
    throw new Error("URL de paiement sécurisée invalide.");
  }
}

export function getSafeMaishaPayPaymentPage(value: string): string {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.hostname !== "marchand.maishapay.online" || url.username || url.password) {
      throw new Error("URL de paiement sécurisée inattendue.");
    }
    return url.toString();
  } catch {
    throw new Error("URL de paiement sécurisée invalide.");
  }
}

export function getSafePayInCheckoutUrl(providerCode: PayInProviderCode, value: string): string {
  return providerCode === "MAISHAPAY" ? getSafeMaishaPayPaymentPage(value) : getSafeOPTGatewayCheckoutUrl(value);
}

/** Validates a checkout URL returned by the generic payment-order API. */
export function getSafePaymentCheckoutUrl(value: string): string {
  try {
    return getSafeOPTGatewayCheckoutUrl(value);
  } catch {
    return getSafeMaishaPayPaymentPage(value);
  }
}

export type UserLicensePlan = { code: string; name: string; price: string; currency: string; maxPharmacies: number | null; isUnlimited: boolean };
export type UserLicense = { plan: UserLicensePlan; status: string; purchasedAt: string | null; ownedPharmaciesCount: number; canCreatePharmacy: boolean };
export type UserLicensePurchase = { reference: string; plan: UserLicensePlan; amount: string; currency: string; providerCode: string; providerReference: string; checkoutUrl: string; status: string; activatedAt: string | null };

function normalizeUserLicensePlan(item: UnknownRecord): UserLicensePlan {
  return { code: String(item.code || ""), name: String(item.name || ""), price: String(item.price || ""), currency: String(item.currency || ""), maxPharmacies: item.max_pharmacies == null ? null : Number(item.max_pharmacies), isUnlimited: Boolean(item.is_unlimited) };
}

function normalizeUserLicense(item: UnknownRecord): UserLicense {
  return {
    plan: normalizeUserLicensePlan(getRecord(item.plan) || {}),
    status: String(item.status || ""),
    purchasedAt: getText(item.purchased_at) || null,
    ownedPharmaciesCount: Number(item.owned_pharmacies_count || 0),
    canCreatePharmacy: Boolean(item.can_create_pharmacy),
  };
}

function normalizeUserLicensePurchase(item: UnknownRecord): UserLicensePurchase {
  return { reference: String(item.reference || ""), plan: normalizeUserLicensePlan(getRecord(item.plan) || {}), amount: String(item.amount || ""), currency: String(item.currency || ""), providerCode: String(item.provider_code || ""), providerReference: String(item.provider_reference || ""), checkoutUrl: String(item.checkout_url || ""), status: String(item.status || ""), activatedAt: getText(item.activated_at) || null };
}

export async function getUserLicensePlans(): Promise<UserLicensePlan[]> {
  const data = await fetchPublicApiJson<unknown>("/api/paiements/user-license-plans/", "Impossible de charger les licences.");
  const record = getRecord(data);
  const rows = Array.isArray(data) ? data : Array.isArray(record?.results) ? record.results : [];
  return rows.map(getRecord).filter((row): row is UnknownRecord => row !== null).map(normalizeUserLicensePlan);
}

export async function getMyUserLicense(): Promise<UserLicense> {
  const data = await fetchApiJson<UnknownRecord>("/api/paiements/my-license/", "Impossible de vérifier votre licence.");
  return normalizeUserLicense(data);
}

export async function getUserLicensePurchases(): Promise<UserLicensePurchase[]> {
  const data = await fetchApiJson<unknown>("/api/paiements/user-license-purchases/", "Impossible de charger vos achats de licence.");
  const record = getRecord(data);
  const rows = Array.isArray(data) ? data : Array.isArray(record?.results) ? record.results : [];
  return rows.map(getRecord).filter((row): row is UnknownRecord => row !== null).map(normalizeUserLicensePurchase);
}

export async function createUserLicensePurchase(planCode: string, idempotencyKey: string, providerCode: PayInProviderCode = "OPTGATEWAY", maishaPay?: MaishaPayPayInDetails): Promise<UserLicensePurchase> {
  const data = await postJson<UnknownRecord>("/api/paiements/user-license-purchases/", "Impossible d'initialiser l'achat de licence.", {
    plan_code: planCode, country: "CD", idempotency_key: idempotencyKey, provider_code: providerCode,
    ...(providerCode === "MAISHAPAY" && maishaPay ? {
      payment_channel: maishaPay.paymentChannel, phone_number: maishaPay.phoneNumber,
      operator: maishaPay.operator, card_provider: maishaPay.cardProvider,
    } : {}),
  });
  const purchase = normalizeUserLicensePurchase(data);
  if (providerCode === "OPTGATEWAY" && !purchase.checkoutUrl) {
    throw new Error("La page de paiement sécurisée n'a pas été fournie par le serveur.");
  }
  return purchase;
}

export const createOPTGatewayUserLicensePurchase = (planCode: string, idempotencyKey: string) =>
  createUserLicensePurchase(planCode, idempotencyKey, "OPTGATEWAY");

export type PaymentOrder = {
  reference: string; kind: "SUBSCRIPTION" | "LICENSE" | "CREDIT_PURCHASE"; label: string;
  pharmacyName: string | null; pharmacyReference: string | null; subscriptionExpiresAt: string | null; amount: string; currency: string; status: string;
  providerStatus: string; paymentMode: "DIRECT" | "HOSTED"; methods: string[];
  operators: string[]; cardNetworks: string[]; feeQuote: PaymentFeeQuote | null; confirmedPaymentAmounts: ConfirmedPaymentAmounts | null; feeNotice: string | null; canInitiate: boolean; checkoutUrl: string;
  attemptState: "NOT_INITIATED" | "SUBMITTING" | "ACCEPTED" | "UNKNOWN" | "REJECTED" | "CONFIRMED" | "CANCELLED";
  businessState: "PENDING" | "CONFIRMED" | "REQUIRES_ADMIN_REVIEW";
};

export type PaymentFeeQuote = {
  commercialAmount: string; feeRate: string; clientFeeAmount: string; grossPaidAmount: string;
  expectedNetAmount: string; currency: string;
  applicationMode: "DEDUCT_FROM_GROSS" | "PROVIDER_ADDS";
};

export type ConfirmedPaymentAmounts = {
  commercialAmount: string; maishapayFeeAmount: string; totalPaidAmount: string; currency: string;
};

export type PaymentOrderVerification = {
  state: "NOT_INITIATED" | "LOCAL_STATUS" | "PENDING" | "CONFIRMED" | "REJECTED" | "TEMPORARILY_UNAVAILABLE" | "RATE_LIMITED" | "IN_PROGRESS";
  message: string;
  retryAfterSeconds?: number;
};

function normalizePaymentOrder(item: UnknownRecord): PaymentOrder {
  return { reference: String(item.reference || ""), kind: String(item.kind || "SUBSCRIPTION") as PaymentOrder["kind"], label: String(item.label || "Paiement Kisinet"), pharmacyName: getText(item.pharmacy_name) || null, pharmacyReference: getText(item.pharmacy_reference) || null, subscriptionExpiresAt: getText(item.subscription_expires_at) || null, amount: String(item.amount || ""), currency: String(item.currency || ""), status: String(item.status || ""), providerStatus: String(item.provider_status || "NOT_INITIATED"), paymentMode: item.payment_mode === "DIRECT" ? "DIRECT" : "HOSTED", methods: Array.isArray(item.methods) ? item.methods.map(String) : [], operators: Array.isArray(item.operators) ? item.operators.map(String) : [], cardNetworks: Array.isArray(item.card_networks) ? item.card_networks.map(String) : [], feeQuote: normalizePaymentFeeQuote(getRecord(item.fee_quote)), confirmedPaymentAmounts: normalizeConfirmedPaymentAmounts(getRecord(item.confirmed_payment_amounts)), feeNotice: getText(item.fee_notice) || null, canInitiate: Boolean(item.can_initiate), checkoutUrl: String(item.checkout_url || ""), attemptState: normalizeAttemptState(item.attempt_state), businessState: normalizeBusinessState(item.business_state) };
}

function normalizePaymentFeeQuote(item: UnknownRecord | null): PaymentFeeQuote | null {
  if (!item) return null;
  const applicationMode = String(item.application_mode || "");
  if (applicationMode !== "DEDUCT_FROM_GROSS" && applicationMode !== "PROVIDER_ADDS") return null;
  return { commercialAmount: String(item.commercial_amount || ""), feeRate: String(item.fee_rate || ""), clientFeeAmount: String(item.client_fee_amount || ""), grossPaidAmount: String(item.gross_paid_amount || ""), expectedNetAmount: String(item.expected_net_amount || ""), currency: String(item.currency || ""), applicationMode };
}

function normalizeConfirmedPaymentAmounts(item: UnknownRecord | null): ConfirmedPaymentAmounts | null {
  if (!item) return null;
  const commercialAmount = getText(item.commercial_amount);
  const maishapayFeeAmount = getText(item.maishapay_fee_amount);
  const totalPaidAmount = getText(item.total_paid_amount);
  const currency = getText(item.currency);
  if (!commercialAmount || !maishapayFeeAmount || !totalPaidAmount || !currency) return null;
  return { commercialAmount, maishapayFeeAmount, totalPaidAmount, currency };
}

function normalizeAttemptState(value: unknown): PaymentOrder["attemptState"] {
  const state = String(value || "NOT_INITIATED");
  return ["NOT_INITIATED", "SUBMITTING", "ACCEPTED", "UNKNOWN", "REJECTED", "CONFIRMED", "CANCELLED"].includes(state)
    ? state as PaymentOrder["attemptState"]
    : "UNKNOWN";
}

function normalizeBusinessState(value: unknown): PaymentOrder["businessState"] {
  const state = String(value || "PENDING");
  return ["PENDING", "CONFIRMED", "REQUIRES_ADMIN_REVIEW"].includes(state)
    ? state as PaymentOrder["businessState"]
    : "PENDING";
}

export async function createSubscriptionPaymentOrder(input: { pharmacyReference: string; planCode: string; durationMonths: number; currency: string }): Promise<PaymentOrder> {
  return normalizePaymentOrder(await postJson<UnknownRecord>("/api/paiements/payment-orders/subscriptions/", "Impossible de créer la commande de paiement.", { pharmacy_reference: input.pharmacyReference, plan_code: input.planCode, duration_months: input.durationMonths, currency: input.currency }));
}

export async function createLicensePaymentOrder(planCode: string, idempotencyKey: string): Promise<PaymentOrder> {
  return normalizePaymentOrder(await postJson<UnknownRecord>("/api/paiements/payment-orders/licenses/", "Impossible de créer la commande de paiement.", { plan_code: planCode, idempotency_key: idempotencyKey }));
}

export async function createCreditPaymentOrder(input: { pharmacyReference: string; packId: number; idempotencyKey: string }): Promise<PaymentOrder> {
  return normalizePaymentOrder(await postJson<UnknownRecord>("/api/paiements/payment-orders/credits/", "Impossible de créer la commande de paiement.", { pharmacy_reference: input.pharmacyReference, pack_id: input.packId, idempotency_key: input.idempotencyKey }));
}

export async function getPaymentOrder(reference: string): Promise<PaymentOrder> {
  return normalizePaymentOrder(await fetchApiJson<UnknownRecord>("/api/paiements/payment-orders/" + encodeURIComponent(reference) + "/", "Impossible de charger le paiement."));
}

export async function initiatePaymentOrder(reference: string, input: { method?: string; phoneNumber?: string; operator?: string; cardProvider?: string }): Promise<PaymentOrder> {
  const data = await postJson<UnknownRecord>("/api/paiements/payment-orders/" + encodeURIComponent(reference) + "/initiate/", "Impossible d'initialiser le paiement.", { method: input.method, phone_number: input.phoneNumber, operator: input.operator, card_provider: input.cardProvider });
  return normalizePaymentOrder(data);
}

export async function quotePaymentOrder(reference: string, input: { method: "MOBILE_MONEY" | "CARD"; operator?: string; cardProvider?: string }): Promise<PaymentFeeQuote | null> {
  const data = await postJson<UnknownRecord>("/api/paiements/payment-orders/" + encodeURIComponent(reference) + "/quote/", "Impossible de calculer les frais.", { method: input.method, operator: input.operator, card_provider: input.cardProvider });
  return normalizePaymentFeeQuote(getRecord(data.fee_quote));
}

export async function refreshPaymentOrder(reference: string): Promise<{ order: PaymentOrder; verification: PaymentOrderVerification }> {
  const data = await postJson<UnknownRecord>(
    "/api/paiements/payment-orders/" + encodeURIComponent(reference) + "/refresh/",
    "Impossible de vérifier le paiement.",
    {},
  );
  const verification = getRecord(data.verification);
  return {
    order: normalizePaymentOrder(data),
    verification: {
      state: String(verification?.state || "TEMPORARILY_UNAVAILABLE") as PaymentOrderVerification["state"],
      message: String(verification?.message || "Le paiement ne peut pas être vérifié pour le moment."),
      ...(typeof verification?.retry_after_seconds === "number" ? { retryAfterSeconds: verification.retry_after_seconds } : {}),
    },
  };
}

/**
 * Champs seat-based ajoutes sur l'abonnement par le backend.
 * Tous optionnels : l'ancienne reponse d'abonnement reste valide.
 */
export type PharmacySubscriptionSeatBilling = {
  pricingPlan?: number | null;
  planSnapshot?: Record<string, unknown>;
  currentUserCount?: number;
  unitPriceSnapshot?: string;
  monthlyAmount?: string;
  billingCycleAnchor?: string | null;
};

function normalizeSubscriptionPayment(item: UnknownRecord): PharmacySubscriptionPayment {
  return {
    id: Number(item.id),
    pharmacyReference: getText(item.pharmacy_reference),
    planCode: String(item.plan_code || ""),
    durationMonths: Number(item.duration_months || 0),
    amount: String(item.amount ?? ""),
    currency: String(item.currency || ""),
    status: String(item.status || ""),
    paidAt: getText(item.paid_at),
    reference: String(item.reference || ""),
    orderId: String(item.order_id || ""),
    providerReference: getText(item.provider_reference),
    createdAt: getText(item.created_at),
  };
}

function normalizePharmacySubscriptionStatus(item: UnknownRecord): PharmacySubscriptionStatus {
  const lastPayment = getRecord(item.last_confirmed_payment);

  return {
    pharmacyReference: String(item.pharmacy_reference || ""),
    planCode: String(item.plan_code || ""),
    planName: String(item.plan_name || item.plan_code || ""),
    status: String(item.status || ""),
    effectiveStatus: String(item.effective_status || item.status || ""),
    periodType: String(item.period_type || "") as PharmacySubscriptionStatus["periodType"],
    durationMonths: Number(item.duration_months || 0),
    commercialDurationMonths:
      item.commercial_duration_months === null || item.commercial_duration_months === undefined
        ? null
        : Number(item.commercial_duration_months),
    commercialDurationDays:
      item.commercial_duration_days === null || item.commercial_duration_days === undefined
        ? null
        : Number(item.commercial_duration_days),
    durationDays:
      item.duration_days === null || item.duration_days === undefined
        ? null
        : Number(item.duration_days),
    startsAt: getText(item.starts_at) ?? null,
    expiresAt: getText(item.expires_at) ?? null,
    daysRemaining: Math.max(0, Number(item.days_remaining || 0)),
    lastConfirmedPayment: lastPayment
      ? {
          confirmedAt: getText(lastPayment.confirmed_at) ?? null,
          amount: String(lastPayment.amount ?? ""),
          currency: String(lastPayment.currency || ""),
        }
      : null,
  };
}

function normalizePharmacyPlan(item: UnknownRecord): PharmacyPlan {
  // La nouvelle API seat-based renvoie `features` sous forme d'objet
  // ({"can_export_pdf": true}) alors que l'ancienne renvoie un tableau
  // ({label, enabled}). On alimente les deux representations.
  const featuresMap = normalizePlanFeaturesMap(item.features);

  return {
    id: Number(item.id),
    code: String(item.code || ""),
    name: String(item.name || item.label || ""),
    description: String(item.description || item.tagline || ""),
    priceMonthly: getText(
      item.price_monthly ?? item.price ?? item.monthly_price ?? item.price_per_user_month,
    ),
    currency: typeof item.currency === "string" ? item.currency : "",
    maxUsers: item.max_users === null || item.max_users === undefined ? null : Number(item.max_users),
    maxBranches: item.max_branches === null || item.max_branches === undefined ? null : Number(item.max_branches),
    unlimitedUsers:
      item.unlimited_users === undefined ? item.max_users === null : Boolean(item.unlimited_users),
    unlimitedProducts: Boolean(item.unlimited_products),
    unlimitedBranches: Boolean(item.unlimited_branches),
    features: Array.isArray(item.features)
      ? item.features.map((feature: unknown) => {
          const featureRecord = feature as UnknownRecord;
          return {
            label: String(featureRecord.label || featureRecord.key || ""),
            enabled: Boolean(featureRecord.enabled),
          };
        })
      : featuresMap
        ? Object.entries(featuresMap).map(([label, enabled]) => ({ label, enabled }))
        : [],
    durations: Array.isArray(item.durations)
      ? item.durations.map((duration: unknown) => {
          const durationRecord = duration as UnknownRecord;
          return {
            durationMonths: Number(durationRecord.duration_months),
            label: String(durationRecord.label || ""),
            discountPercentage: Number(durationRecord.discount_percentage),
            totalAmount: String(durationRecord.total_amount ?? ""),
          };
        })
      : [],
    analysisCredits:
      item.analysis_credits && typeof item.analysis_credits === "object"
        ? normalizePharmacyPlanAnalysisCredits(item.analysis_credits as UnknownRecord)
        : undefined,
    highlighted: Boolean(item.highlighted ?? item.is_popular ?? item.popular),
    version: item.version === undefined ? undefined : Number(item.version),
    pricePerUserMonth: getText(item.price_per_user_month),
    includedAiCreditPerUserMonth:
      item.included_ai_credit_per_user_month === undefined
        ? undefined
        : Number(item.included_ai_credit_per_user_month),
    minBillableUsers: item.min_billable_users === undefined ? undefined : Number(item.min_billable_users),
    currencyId: typeof item.currency === "number" ? item.currency : undefined,
    isActive: item.is_active === undefined ? undefined : Boolean(item.is_active),
    featuresMap,
    createdAt: getText(item.created_at),
    updatedAt: getText(item.updated_at),
  };
}

function normalizePlanFeaturesMap(value: unknown): Record<string, boolean> | undefined {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return undefined;
  }

  return Object.fromEntries(
    Object.entries(value as UnknownRecord).map(([key, entry]) => [key, Boolean(entry)]),
  );
}

function normalizePharmacyPlanAnalysisCredits(item: UnknownRecord): PharmacyPlanAnalysisCredits {
  return {
    enabled: Boolean(item.enabled),
    label: String(item.label || "Crédits d'analyse"),
    monthlyAnalysisCredits: Number(item.monthly_analysis_credits || 0),
    perUserMonthlyAnalysisCredits: Number(item.per_user_monthly_analysis_credits || 0),
    multiplyByDurationMonths: Boolean(item.multiply_by_duration_months),
    unusedCreditsExpire: Boolean(item.unused_credits_expire),
    periodScope: String(item.period_scope || ""),
  };
}

export async function getPharmacyPlans(): Promise<PharmacyPlan[]> {
  const data = await fetchPublicApiJson<unknown>(
    "/api/paiements/pharmacy-plans/",
    "Impossible de charger les plans pharmacie.",
  );
  const record = data as UnknownRecord | null;
  const rows = Array.isArray(data)
    ? data
    : Array.isArray(record?.results)
      ? record.results
      : [];

  return rows
    .filter((item: unknown): item is UnknownRecord => Boolean(item) && typeof item === "object")
    .map((item: UnknownRecord) => normalizePharmacyPlan(item))
    .filter((plan: PharmacyPlan) => Boolean(plan.id) || Boolean(plan.name));
}

export async function getPharmacyPlan(name: string): Promise<PharmacyPlan> {
  const data = await fetchPublicApiJson<UnknownRecord>(
    "/api/paiements/pharmacy-plans/" + encodeURIComponent(name) + "/",
    "Impossible de charger le plan pharmacie.",
  );

  return normalizePharmacyPlan(data);
}

/**
 * Initialise un paiement d'abonnement. Le montant est toujours calculé par le
 * backend à partir du forfait fixe et de la durée sélectionnée.
 *
 * Le frontend ne transmet que les informations de la commande : identifiant du
 * plan, duree, devise et fournisseur explicitement selectionne. Le backend reste la seule
 * source de verite pour le montant, les remises et les credits IA inclus :
 * aucun montant n'est envoye ni recalcule ici.
 */
export async function initiateAgregateurSubscriptionCheckout(payload: {
  pharmacyReference: string;
  planCode: string;
  durationMonths: number;
  currency: string;
  /** Identifiant numerique du plan, quand il est connu. */
  planId?: number;
  providerCode: PayInProviderCode;
  maishaPay?: MaishaPayPayInDetails;
}): Promise<AgregateurSubscriptionCheckout> {
  const pharmacyReference = payload.pharmacyReference.trim();
  if (!pharmacyReference) {
    throw new Error("La référence de la pharmacie est requise pour lancer le paiement.");
  }

  if (!payload.planCode && !Number.isFinite(payload.planId)) {
    throw new Error("Le plan sélectionné est introuvable.");
  }

  if (!Number.isInteger(payload.durationMonths) || payload.durationMonths < 1) {
    throw new Error("La durée d'abonnement sélectionnée est invalide.");
  }

  const body: UnknownRecord = {
    pharmacy_reference: pharmacyReference,
    plan_code: payload.planCode,
    duration_months: payload.durationMonths,
    currency: payload.currency,
    provider_code: payload.providerCode,
  };

  if (payload.providerCode === "MAISHAPAY" && payload.maishaPay) {
    body.payment_channel = payload.maishaPay.paymentChannel;
    body.phone_number = payload.maishaPay.phoneNumber;
    body.operator = payload.maishaPay.operator;
    body.card_provider = payload.maishaPay.cardProvider;
  }

  if (Number.isFinite(payload.planId) && Number(payload.planId) > 0) {
    body.plan_id = Number(payload.planId);
  }

  const data = await postJson<UnknownRecord>(
    // Next.js sert le BFF sans slash final. Le route handler reconstruit ensuite
    // le chemin Django canonique avec son slash final avant de calculer HMAC.
    "/api/paiements/pharmacy-subscriptions/agregateur/checkout",
    "Impossible d'initialiser le paiement.",
    body,
  );

  const payment = normalizeSubscriptionPayment((data.payment || {}) as UnknownRecord);
  const providerCode = String(data.provider_code || payload.providerCode) as PayInProviderCode;
  const checkoutUrl = String(data.checkout_url || "").trim()
    ? getSafePayInCheckoutUrl(providerCode, String(data.checkout_url || ""))
    : "";

  if (providerCode === "OPTGATEWAY" && !checkoutUrl) {
    throw new Error(
      "Le serveur n'a pas renvoyé d'URL de paiement. Réessayez dans quelques instants.",
    );
  }

  return {
    checkoutUrl,
    providerCode,
    providerTransactionReference: String(data.provider_transaction_reference || ""),
    paymentStatus: String(data.payment_status || "PENDING"),
    payment,
    subscription: data.subscription,
  };
}

export async function getPharmacySubscriptionPayment(
  paymentId: number,
  pharmacyReference: string,
): Promise<PharmacySubscriptionPayment> {
  const params = new URLSearchParams({ pharmacy_reference: pharmacyReference });
  const data = await fetchApiJson<UnknownRecord>(
    "/api/paiements/subscription-payments/" +
      encodeURIComponent(String(paymentId)) +
      "/?" +
      params.toString(),
    "Impossible de vérifier le statut du paiement.",
  );
  return normalizeSubscriptionPayment(data);
}

export async function getPharmacySubscriptionPayments(
  pharmacyReference: string,
): Promise<PharmacySubscriptionPayment[]> {
  const params = new URLSearchParams({ pharmacy_reference: pharmacyReference });
  const data = await fetchApiJson<unknown>(
    "/api/paiements/subscription-payments/?" + params.toString(),
    "Impossible de charger l'historique des paiements.",
  );
  const record = getRecord(data);
  const rows = Array.isArray(data) ? data : Array.isArray(record?.results) ? record.results : [];

  return rows
    .map(getRecord)
    .filter((row): row is UnknownRecord => row !== null)
    .map(normalizeSubscriptionPayment);
}

export async function getPharmacySubscriptionStatus(
  pharmacyReference: string,
): Promise<PharmacySubscriptionStatus> {
  const params = new URLSearchParams({ pharmacy_reference: pharmacyReference });
  const data = await fetchApiJson<UnknownRecord>(
    "/api/paiements/pharmacy-subscriptions/status/?" + params.toString(),
    "Impossible de charger les informations d'abonnement.",
  );

  return normalizePharmacySubscriptionStatus(data);
}

export async function getCitiesOrProvinces(country: string): Promise<CityOrProvinceOption[]> {
  const params = new URLSearchParams();
  if (country) {
    params.set("country", country);
  }

  const path = "/api/pharmacies/cities-or-provinces/" + (params.size ? "?" + params.toString() : "");
  const data = await fetchApiJson<unknown>(path, "Impossible de charger les villes ou provinces.");
  const rows = Array.isArray(data) ? data : [];

  return rows
    .filter((item: unknown): item is UnknownRecord => Boolean(item) && typeof item === "object")
    .map((item) => ({
      id: Number(item.id),
      country: Number(item.country),
      countryPhoneCode: String(item.country_phone_code || ""),
      name: String(item.name || ""),
      code: getText(item.code),
    }))
    .filter((city) => city.id && city.name);
}

export async function getPharmacyProducts(
  pharmacyId: string,
  filters: ProductFilters = {},
): Promise<PaginatedProducts> {
  const params = new URLSearchParams({ pharmacy_reference: pharmacyId });
  appendFilter(params, "search", filters.search);
  appendFilter(params, "reference", filters.reference);
  appendFilter(params, "name", filters.name);
  appendFilter(params, "form", filters.form);
  appendFilter(params, "target_gender", filters.targetGender);
  appendFilter(params, "target_age_group", filters.targetAgeGroup);
  appendFilter(params, "therapeutic_category", filters.therapeuticCategory);
  appendFilter(params, "strength", filters.strength);
  appendFilter(params, "package", filters.package);
  appendFilter(params, "stock_status", filters.stockStatus);
  appendFilter(params, "min_stock", filters.minStock);
  appendFilter(params, "max_stock", filters.maxStock);
  appendFilter(params, "min_sale_price", filters.minSalePrice);
  appendFilter(params, "max_sale_price", filters.maxSalePrice);
  appendFilter(params, "min_purchase_price", filters.minPurchasePrice);
  appendFilter(params, "max_purchase_price", filters.maxPurchasePrice);
  appendFilter(params, "created_from", filters.createdFrom);
  appendFilter(params, "created_to", filters.createdTo);
  appendFilter(params, "updated_from", filters.updatedFrom);
  appendFilter(params, "updated_to", filters.updatedTo);
  appendFilter(params, "ordering", filters.ordering);
  appendFilter(params, "page", filters.page);

  const data = await fetchApiJson<unknown>(
    "/api/products/?" + params.toString(),
    "Impossible de charger les produits.",
  );
  const dataRecord = getRecord(data);
  const rows: unknown[] = Array.isArray(data)
    ? data
    : Array.isArray(dataRecord?.results)
      ? dataRecord.results
      : [];
  const results = rows
    .filter((item: unknown): item is UnknownRecord => Boolean(item) && typeof item === "object")
    .map(normalizeProduct)
    .filter((product: ProductSummary) => Boolean(product.reference));

  return {
    count: Number(dataRecord?.count ?? results.length),
    next: getText(dataRecord?.next) || null,
    previous: getText(dataRecord?.previous) || null,
    results,
  };
}

export async function getProductFilterOptions(pharmacyId: string): Promise<ProductFilterOptions> {
  const params = new URLSearchParams({ pharmacy_reference: pharmacyId });
  const data = await fetchApiJson<unknown>(
    "/api/products/filter-options/?" + params.toString(),
    "Impossible de charger les filtres produits.",
  );

  return normalizeFilterOptions(data);
}

function appendFilter(params: URLSearchParams, name: string, value?: string) {
  if (value && value.trim()) {
    params.set(name, value.trim());
  }
}

export async function getPharmacyPermissions(pharmacyId: string): Promise<PharmacyPermissions> {
  const data = await fetchApiJson<unknown>(
    "/api/pharmacies/" + pharmacyId + "/permissions/",
    "Impossible de charger vos permissions.",
  );
  const record = getRecord(data) || {};

  return Object.fromEntries(
    Object.entries(record).map(([key, value]) => [key, Boolean(value)]),
  ) as PharmacyPermissions;
}

export function canViewPharmacyGeneralSettings(permissions: PharmacyPermissions): boolean {
  // Modifier les paramètres généraux donne aussi le droit de les consulter.
  return Boolean(permissions.general_settings_view || permissions.general_settings_update);
}

export function canUpdatePharmacyGeneralSettings(permissions: PharmacyPermissions): boolean {
  // La modification des paramètres généraux ne dépend pas de pharmacy_update.
  return Boolean(permissions.general_settings_update);
}

export async function getPharmacyDetail(pharmacyId: string): Promise<PharmacyDetail> {
  const data = await fetchApiJson<unknown>(
    "/api/pharmacies/" + pharmacyId + "/",
    "Impossible de charger les informations de la pharmacie.",
  );

  return normalizePharmacyDetail((data || {}) as UnknownRecord);
}

export async function updatePharmacy(
  pharmacyId: string,
  input: UpdatePharmacyInput,
): Promise<PharmacyDetail> {
  const payload: Record<string, unknown> = {
    name: input.name,
    email: input.email,
    phone_number: input.phoneNumber,
  };

  // L'adresse est imbriquee : on l'envoie uniquement si fournie.
  if (input.address) {
    payload.adresse = {
      country: input.address.country,
      city_or_province: input.address.cityOrProvince ?? null,
      neighborhood: input.address.neighborhood,
      street: input.address.street,
      complement_adresse: input.address.complementAdresse,
      postal_code: input.address.postalCode,
      proximite_transports: input.address.proximiteTransports,
      formatted_address: input.address.formattedAddress,
    };
  }

  const data = await sendApiJson<unknown>(
    "/api/pharmacies/" + pharmacyId + "/",
    "PUT",
    "Impossible de modifier la pharmacie.",
    payload,
  );

  return normalizePharmacyDetail((data || {}) as UnknownRecord);
}

export async function getPharmacyGeneralSettings(
  pharmacyId: string,
): Promise<PharmacyGeneralSettings> {
  const data = await fetchApiJson<unknown>(
    "/api/pharmacies/" + pharmacyId + "/general-settings/",
    "Impossible de charger les paramètres généraux de la pharmacie.",
  );

  return normalizePharmacyGeneralSettings((data || {}) as UnknownRecord);
}

export async function updatePharmacyGeneralSettings(
  pharmacyId: string,
  input: UpdatePharmacyGeneralSettingsInput,
): Promise<PharmacyGeneralSettings> {
  const payload: UnknownRecord = {};

  if (input.receiptPaperWidth !== undefined) {
    payload.receipt_paper_width = input.receiptPaperWidth;
  }
  if (input.isPublic !== undefined) {
    payload.is_public = input.isPublic;
  }

  // Seuls les champs modifiables sont envoyés : la pharmacie et les dates
  // restent contrôlées par le backend.
  const data = await sendApiJson<unknown>(
    "/api/pharmacies/" + pharmacyId + "/general-settings/",
    "PATCH",
    "Impossible de modifier les paramètres généraux de la pharmacie.",
    payload,
  );

  return normalizePharmacyGeneralSettings((data || {}) as UnknownRecord);
}

export async function getPharmacyMembers(pharmacyId: string): Promise<PharmacyMember[]> {
  const data = await fetchApiJson<unknown>(
    "/api/pharmacies/" + pharmacyId + "/members/",
    "Impossible de charger les membres.",
  );
  const rows = Array.isArray(data) ? data : [];

  return rows
    .filter((item: unknown): item is UnknownRecord => Boolean(item) && typeof item === "object")
    .map(normalizePharmacyMember)
    .filter((member) => Boolean(member.id));
}

export async function updatePharmacyMember(
  pharmacyId: string,
  memberId: number,
  input: UpdatePharmacyMemberInput,
): Promise<PharmacyMember> {
  const payload = {
    role: input.role,
    is_suspended: input.isSuspended,
  };
  const data = await postJson<unknown>(
    "/api/pharmacies/" + pharmacyId + "/members/" + memberId + "/",
    "Impossible de modifier ce membre.",
    payload,
  );

  return normalizePharmacyMember((data || {}) as UnknownRecord);
}

export async function suspendPharmacyMember(
  pharmacyId: string,
  memberId: number,
): Promise<PharmacyMember> {
  const data = await postJson<unknown>(
    "/api/pharmacies/" + pharmacyId + "/members/" + memberId + "/",
    "Impossible de suspendre ce membre.",
    { is_suspended: true },
  );

  return normalizePharmacyMember((data || {}) as UnknownRecord);
}

export async function deletePharmacyMember(pharmacyId: string, memberId: number) {
  await sendApiJson<unknown>(
    "/api/pharmacies/" + pharmacyId + "/members/" + memberId + "/",
    "DELETE",
    "Impossible de supprimer ce membre.",
  );
}

export async function assignPharmacyMemberPermissions(
  pharmacyId: string,
  memberId: number,
  permissions: PharmacyPermissions,
): Promise<PharmacyMember> {
  const data = await sendApiJson<unknown>(
    "/api/pharmacies/" + pharmacyId + "/members/" + memberId + "/permissions/",
    "PUT",
    "Le backend n'a pas renvoyé la raison de cette erreur.",
    permissions,
  );

  return normalizePharmacyMember((data || {}) as UnknownRecord);
}

export async function searchPharmacyMemberCandidate(
  pharmacyId: string,
  email: string,
): Promise<MemberCandidate> {
  const normalizedEmail = email.trim().toLowerCase();
  const data = await fetchApiJson<unknown>(
    "/api/pharmacies/" + pharmacyId + "/member-candidates/?email=" + encodeURIComponent(normalizedEmail),
    "Aucun compte Kisinet n’est associé à cette adresse e-mail.",
  );
  return normalizeMemberCandidate((data || {}) as UnknownRecord);
}

export async function getPharmacyMemberInvitations(
  pharmacyId: string,
): Promise<PharmacyMemberInvitation[]> {
  const data = await fetchApiJson<unknown>(
    "/api/pharmacies/" + pharmacyId + "/member-invitations/",
    "Impossible de charger les invitations.",
  );
  const rows = Array.isArray(data) ? data : [];
  return rows
    .filter((item: unknown): item is UnknownRecord => Boolean(item) && typeof item === "object")
    .map(normalizePharmacyMemberInvitation)
    .filter((invitation) => Boolean(invitation.id));
}

export async function createPharmacyMemberInvitation(
  pharmacyId: string,
  input: CreateMemberInvitationPayload,
): Promise<PharmacyMemberInvitation> {
  const data = await postJson<unknown>(
    "/api/pharmacies/" + pharmacyId + "/member-invitations/",
    "Impossible d’envoyer cette invitation.",
    { user_reference: input.userReference, role: input.role },
  );
  return normalizePharmacyMemberInvitation((data || {}) as UnknownRecord);
}

export async function revokePharmacyMemberInvitation(
  pharmacyId: string,
  invitationId: number,
): Promise<PharmacyMemberInvitation> {
  const data = await postApiJson<unknown>(
    "/api/pharmacies/" + pharmacyId + "/member-invitations/" + invitationId + "/revoke/",
    "Impossible de révoquer cette invitation.",
  );
  return normalizePharmacyMemberInvitation((data || {}) as UnknownRecord);
}

export async function resendPharmacyMemberInvitation(
  pharmacyId: string,
  invitationId: number,
): Promise<PharmacyMemberInvitation> {
  const data = await postApiJson<unknown>(
    "/api/pharmacies/" + pharmacyId + "/member-invitations/" + invitationId + "/resend/",
    "Impossible de renvoyer cette invitation.",
  );
  return normalizePharmacyMemberInvitation((data || {}) as UnknownRecord);
}

export async function getPharmacyMemberInvitationPreview(
  token: string,
): Promise<PharmacyMemberInvitationPreview> {
  const data = await fetchApiJson<unknown>(
    "/api/pharmacies/member-invitations/preview/?token=" + encodeURIComponent(token),
    "Impossible de charger cette invitation.",
  );
  return normalizePharmacyMemberInvitationPreview((data || {}) as UnknownRecord);
}

export async function acceptPharmacyMemberInvitation(
  token: string,
): Promise<PharmacyMemberInvitation> {
  const data = await postJson<unknown>(
    "/api/pharmacies/member-invitations/accept/",
    "Impossible d’accepter cette invitation.",
    { token },
    { preserveErrorStatuses: [403] },
  );
  return normalizePharmacyMemberInvitation((data || {}) as UnknownRecord);
}

export async function declinePharmacyMemberInvitation(
  token: string,
): Promise<PharmacyMemberInvitation> {
  const data = await postJson<unknown>(
    "/api/pharmacies/member-invitations/decline/",
    "Impossible de refuser cette invitation.",
    { token },
    { preserveErrorStatuses: [403] },
  );
  return normalizePharmacyMemberInvitation((data || {}) as UnknownRecord);
}

export async function getPharmacyLegalDocuments(
  pharmacyId: string,
): Promise<PharmacyLegalDocument[]> {
  const data = await fetchApiJson<unknown>(
    "/api/pharmacies/" + pharmacyId + "/legal-documents/",
    "Impossible de charger les documents juridiques.",
  );
  const rows = Array.isArray(data) ? data : [];
  return rows
    .filter((item: unknown): item is UnknownRecord => Boolean(item) && typeof item === "object")
    .map(normalizePharmacyLegalDocument);
}

export async function getPharmacyLegalDocument(
  pharmacyId: string,
  documentId: number,
): Promise<PharmacyLegalDocument> {
  const data = await fetchApiJson<unknown>(
    "/api/pharmacies/" + pharmacyId + "/legal-documents/" + documentId + "/",
    "Impossible de charger ce document juridique.",
  );
  return normalizePharmacyLegalDocument((data || {}) as UnknownRecord);
}

export async function createPharmacyLegalDocument(
  pharmacyId: string,
  input: CreatePharmacyLegalDocumentInput,
): Promise<PharmacyLegalDocument> {
  const formData = new FormData();
  formData.append("document_type", input.document_type);
  if (input.title !== undefined) formData.append("title", input.title);
  if (input.document_number !== undefined) formData.append("document_number", input.document_number);
  if (input.file) formData.append("file", input.file);
  if (input.issued_at) formData.append("issued_at", input.issued_at);
  if (input.expires_at) formData.append("expires_at", input.expires_at);
  if (input.issuing_authority) formData.append("issuing_authority", input.issuing_authority);

  const response = await authenticatedFetch(
    apiBaseUrl.replace(/\/$/, "") + "/api/pharmacies/" + pharmacyId + "/legal-documents/",
    {
      method: "POST",
      cache: "no-store",
      headers: {
        Accept: "application/json",
      },
      body: formData,
    },
  );

  const responseText = await response.text();
  const data = parseJsonResponse(responseText);

  if (!response.ok) {
    throw new Error(getApiErrorMessage(data, "Impossible de créer ce document juridique."));
  }

  return normalizePharmacyLegalDocument((data || {}) as UnknownRecord);
}

export async function updatePharmacyLegalDocument(
  pharmacyId: string,
  documentId: number,
  input: UpdatePharmacyLegalDocumentInput,
): Promise<PharmacyLegalDocument> {
  const formData = new FormData();
  if (input.title !== undefined) formData.append("title", input.title);
  if (input.document_number !== undefined)
    formData.append("document_number", input.document_number);
  if (input.file) formData.append("file", input.file);
  if (input.issued_at !== undefined) formData.append("issued_at", input.issued_at);
  if (input.expires_at !== undefined) formData.append("expires_at", input.expires_at);
  if (input.issuing_authority !== undefined)
    formData.append("issuing_authority", input.issuing_authority);
  if (input.is_active !== undefined) formData.append("is_active", String(input.is_active));

  const response = await authenticatedFetch(
    apiBaseUrl.replace(/\/$/, "") + "/api/pharmacies/" + pharmacyId + "/legal-documents/" + documentId + "/",
    {
      method: "PATCH",
      cache: "no-store",
      headers: {
        Accept: "application/json",
      },
      body: formData,
    },
  );

  const responseText = await response.text();
  const data = parseJsonResponse(responseText);

  if (!response.ok) {
    throw new Error(getApiErrorMessage(data, "Impossible de mettre à jour ce document juridique."));
  }

  return normalizePharmacyLegalDocument((data || {}) as UnknownRecord);
}

export async function deletePharmacyLegalDocument(pharmacyId: string, documentId: number) {
  const response = await authenticatedFetch(
    apiBaseUrl.replace(/\/$/, "") + "/api/pharmacies/" + pharmacyId + "/legal-documents/" + documentId + "/",
    {
      method: "DELETE",
      cache: "no-store",
      headers: {
        Accept: "application/json",
      },
    },
  );

  if (!response.ok) {
    const responseText = await response.text();
    const data = parseJsonResponse(responseText);
    throw new Error(getApiErrorMessage(data, "Impossible de supprimer ce document juridique."));
  }
}

export async function getPharmacyLegalDocumentDownloadUrl(
  pharmacyId: string,
  documentId: number,
): Promise<{ url: string }> {
  const response = await authenticatedFetch(
    apiBaseUrl.replace(/\/$/, "") + "/api/pharmacies/" + pharmacyId + "/legal-documents/" + documentId + "/download/",
    {
      method: "GET",
      cache: "no-store",
      headers: {
        Accept: "application/json",
      },
    },
  );

  if (!response.ok) {
    const responseText = await response.text();
    const data = parseJsonResponse(responseText);
    throw new Error(getApiErrorMessage(data, "Impossible d'obtenir l'URL de téléchargement."));
  }

  const responseText = await response.text();
  const data = parseJsonResponse(responseText);

  return { url: String((data as { url?: string }).url || "") };
}

function getApiErrorMessages(data: unknown, fallback: string, path = ""): string[] {
  const record = getRecord(data);
  if (!record) {
    if (Array.isArray(data)) {
      return data.flatMap((item) => getApiErrorMessages(item, fallback, path));
    }

    if (typeof data === "string") {
      return [path ? path + " : " + data : data];
    }

    return [fallback];
  }

  if (typeof record.detail === "string") {
    return [record.detail];
  }

  const messages = Object.entries(record)
    .flatMap(([field, value]) => {
      const fieldPath = path ? path + "." + field : field;

      if (Array.isArray(value)) {
        return value.flatMap((item) => getApiErrorMessages(item, fallback, fieldPath));
      }

      if (typeof value === "string") {
        return [fieldPath + " : " + value];
      }

      if (value && typeof value === "object") {
        return getApiErrorMessages(value, fallback, fieldPath);
      }

      return [];
    })
    .filter(Boolean);

  return messages.length ? messages : [fallback];
}

export function getApiErrorMessage(data: unknown, fallback: string) {
  return getApiErrorMessages(data, fallback).join("\n");
}

export function parseJsonResponse(responseText: string) {
  if (!responseText.trim()) {
    return null;
  }

  try {
    return JSON.parse(responseText);
  } catch {
    return null;
  }
}

export async function createPharmacy(input: CreatePharmacyInput): Promise<PharmacySummary> {
  const adresse = {
    country: input.country,
    city_or_province: input.cityOrProvince || undefined,
    street: input.street,
    neighborhood: input.neighborhood,
  };

  const invitedBy = (input.invitedBy || "").trim().toUpperCase();

  const payload = {
    name: input.name,
    email: input.email || undefined,
    phone_number: input.phoneNumber || undefined,
    devise: input.devise || "USD",
    // Le backend résout lui-même la référence publique du parrain vers le
    // compte correspondant : on omet la clé quand aucun code n'est saisi.
    invited_by: invitedBy || undefined,
    adresse,
  };

  const response = await authenticatedFetch(apiBaseUrl.replace(/\/$/, "") + "/api/pharmacies/", {
    method: "POST",
    cache: "no-store",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const responseText = await response.text();
  const data = parseJsonResponse(responseText);

  if (!response.ok) {
    throw new Error(getApiErrorMessage(data, "Impossible de créer cette pharmacie."));
  }

  if (!data || typeof data !== "object") {
    throw new Error("La pharmacie a été créée, mais la réponse du serveur est invalide.");
  }

  return normalizePharmacy(data as UnknownRecord);
}
