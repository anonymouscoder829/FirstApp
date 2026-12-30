export type AdminLocale = "en" | "ta" | "hi" | "kn" | "ml" | "te";

export interface LocaleOption {
  code: AdminLocale;
  /** Native script label shown to users (e.g. "தமிழ்"). */
  nativeLabel: string;
  englishLabel: string;
  /** Optional Google Fonts family name loaded lazily for Indic scripts. */
  googleFontFamily?: string;
  fontStack?: string;
}

export const LOCALE_OPTIONS: LocaleOption[] = [
  {
    code: "en",
    nativeLabel: "English",
    englishLabel: "English",
  },
  {
    code: "ta",
    nativeLabel: "தமிழ்",
    englishLabel: "Tamil",
    googleFontFamily: "Noto+Sans+Tamil:wght@400;500;600;700",
    fontStack: '"Noto Sans Tamil", "Inter", system-ui, sans-serif',
  },
  {
    code: "hi",
    nativeLabel: "हिन्दी",
    englishLabel: "Hindi",
    googleFontFamily: "Noto+Sans+Devanagari:wght@400;500;600;700",
    fontStack: '"Noto Sans Devanagari", "Inter", system-ui, sans-serif',
  },
  {
    code: "kn",
    nativeLabel: "ಕನ್ನಡ",
    englishLabel: "Kannada",
    googleFontFamily: "Noto+Sans+Kannada:wght@400;500;600;700",
    fontStack: '"Noto Sans Kannada", "Inter", system-ui, sans-serif',
  },
  {
    code: "ml",
    nativeLabel: "മലയാളം",
    englishLabel: "Malayalam",
    googleFontFamily: "Noto+Sans+Malayalam:wght@400;500;600;700",
    fontStack: '"Noto Sans Malayalam", "Inter", system-ui, sans-serif',
  },
  {
    code: "te",
    nativeLabel: "తెలుగు",
    englishLabel: "Telugu",
    googleFontFamily: "Noto+Sans+Telugu:wght@400;500;600;700",
    fontStack: '"Noto Sans Telugu", "Inter", system-ui, sans-serif',
  },
];

export const VALID_LOCALES = new Set<AdminLocale>(
  LOCALE_OPTIONS.map((l) => l.code)
);

export function isAdminLocale(value: unknown): value is AdminLocale {
  return typeof value === "string" && VALID_LOCALES.has(value as AdminLocale);
}

export function getLocaleOption(locale: AdminLocale): LocaleOption {
  return LOCALE_OPTIONS.find((l) => l.code === locale) ?? LOCALE_OPTIONS[0];
}

export type AdminMessageKey = keyof AdminMessages;

export interface AdminMessages {
  // Common actions
  save: string;
  saveChanges: string;
  saving: string;
  cancel: string;
  discard: string;
  edit: string;
  delete: string;
  remove: string;
  add: string;
  close: string;
  search: string;
  reset: string;
  reload: string;
  syncLiveData: string;
  signOut: string;
  signIn: string;
  viewSite: string;
  livePreview: string;
  hidePreview: string;
  mobile: string;
  desktop: string;
  all: string;
  more: string;
  upload: string;
  uploading: string;
  replace: string;
  unsavedChanges: string;
  languageLabel: string;
  languageHint: string;

  // Status labels
  statusLive: string;
  statusTrial: string;
  statusSuspended: string;
  statusActive: string;
  statusHidden: string;
  statusNew: string;
  statusReplied: string;
  statusDone: string;
  statusArchived: string;
  statusPinned: string;
  statusUpgrade: string;
  statusIncluded: string;

  // Login & Password Gate
  loginSubtitle: string;
  emailLabel: string;
  passwordLabel: string;
  showPassword: string;
  hidePassword: string;
  signingIn: string;
  backToBusiness: string;
  forcePwTitle: string;
  forcePwSubtitle: string;
  newPasswordLabel: string;
  confirmPasswordLabel: string;
  savePwAndContinue: string;
  signOutDifferent: string;
  pwHint: string;

  // Navigation Hubs & Sub-tabs
  navHome: string;
  navInbox: string;
  navDaily: string;
  navCatalog: string;
  navWebsite: string;
  navSettings: string;
  subOverview: string;
  subSlideshow: string;
  subGallery: string;
  subPageLayout: string;
  subAboutFaq: string;
  subContactHours: string;
  subBrandPassword: string;
  subReviews: string;
  subPlanBilling: string;
  allSections: string;
  currentPlan: string;

  // Dashboard
  greetingMorning: string;
  greetingAfternoon: string;
  greetingEvening: string;
  dashboardSubtitle: string;
  copyLink: string;
  copiedLink: string;
  kpiNewEnquiries: string;
  kpiNeedsReply: string;
  kpiActiveOffers: string;
  kpiItemsLive: string;
  kpiStorage: string;
  checklistTitle: string;
  checklistProgress: string;
  checklistAddress: string;
  checklistAddressHint: string;
  checklistLogo: string;
  checklistLogoHint: string;
  checklistHours: string;
  checklistHoursHint: string;
  checklistOffer: string;
  checklistOfferHint: string;
  startBtn: string;
  recentEnquiries: string;
  allCaughtUp: string;
  openInbox: string;
  shopQrTitle: string;
  shopQrHint: string;
  downloadQr: string;

  // Inbox / Requests
  inboxSearchPlaceholder: string;
  inboxEmptyTitle: string;
  inboxEmptyDesc: string;
  callBtn: string;
  replyWhatsApp: string;
  updateStatus: string;
  phoneLabel: string;
  teamNoteLabel: string;
  saveNote: string;
  deleteEnquiry: string;

  // Brand & Password Settings
  brandTitle: string;
  brandSubtitle: string;
  wordmarkLabel: string;
  saveWordmark: string;
  primaryLogo: string;
  headerLogo: string;
  faviconLogo: string;
  assignedTheme: string;
  assignedThemeNote: string;
  changePasswordTitle: string;
  signedInAs: string;
  updatePasswordBtn: string;
  updatingPassword: string;

  // First-login 5-step Guided Tour
  tourReplayLabel: string;
  tourSkip: string;
  tourBack: string;
  tourNext: string;
  tourFinish: string;
  tourStepCounter: string;
  tourStep1Title: string;
  tourStep1Desc: string;
  tourStep2Title: string;
  tourStep2Desc: string;
  tourStep3Title: string;
  tourStep3Desc: string;
  tourStep4Title: string;
  tourStep4Desc: string;
  tourStep5Title: string;
  tourStep5Desc: string;
}
