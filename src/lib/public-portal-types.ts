export type PublicHeroData = {
  title: string;
  description: string;
  primaryButtonText: string;
  primaryButtonLink: string;
  secondaryButtonText: string;
  secondaryButtonLink: string;
  imageUrl: string;
  imageAlt: string;
};

export type PublicDistributionRecord = {
  id: string;
  date: string;
  beneficiaryId: string;
  beneficiaryName: string;
  pigTag: string;
  breed: string | null;
  condition: string | null;
};

export type PublicReturnRecord = {
  id: string;
  date: string;
  beneficiaryId: string;
  beneficiaryName: string;
  quantity: number;
  condition: string | null;
  veterinaryVerified: boolean;
};

export type PublicActivityRecord = {
  id: string;
  date: string;
  type: "DISTRIBUTION" | "RETURN" | "REPORT" | "VETERINARY" | "COOPERATIVE";
  title: string;
  detail: string;
};

export type PublicExecutiveMember = {
  position: string;
  fullName: string;
  remark: string | null;
};

export type PublicMeetingSchedule = {
  meeting1: string;
  meeting2: string;
};

export type PublicProjectAreaSummary = {
  projectArea: string;
  totalBeneficiaries: number;
  male: number;
  female: number;
  genderNotStated: number;
  validNationalIds: number;
  missingOrInvalidIds: number;
};

export type PublicCooperativeSummary = {
  id: string;
  name: string;
  code: string | null;
  projectArea?: string | null;
  district: string;
  sector: string;
  cell: string;
  village: string;
  memberCount: number;
  familiesSupported: number;
  pigsReceived: number;
  pigsReturned: number;
  leaderName: string | null;
  coordinatorName: string | null;
  photoUrl: string | null;
  meetingSchedule?: PublicMeetingSchedule | null;
  executiveCommittee?: PublicExecutiveMember[];
  distributions: PublicDistributionRecord[];
  returns: PublicReturnRecord[];
  activities: PublicActivityRecord[];
};

export type PublicBeneficiarySummary = {
  id: string;
  fullName: string;
  cooperativeId: string | null;
  cooperativeName: string | null;
  district: string;
  sector: string;
  cell: string;
  village: string;
  gender?: string | null;
  iherenaCode?: string | null;
  executiveRole?: string | null;
  sn?: number | null;
  receivedCount: number;
  returnedCount: number;
  statusLabel: "Completed" | "In Progress" | "Raising" | "Registered";
  joinedDate: string;
  testimony: string | null;
};

export type PublicPaymentInfo = {
  paymentCode: string;
  paymentLabel: string;
};

export type PublicTeamMemberCard = {
  id: string;
  fullName: string;
  role: string;
  specialization: string | null;
  bio: string | null;
  photoUrl: string | null;
};

export type PublicGalleryCard = {
  id: string;
  title: string;
  description: string | null;
  imageUrl: string;
  category: string | null;
  location: string | null;
};

export type PublicStoreProductSummary = {
  id: string;
  name: string;
  effectivePrice: string;
  stock: number;
  category: string;
  storeSection: string;
  imageUrl: string | null;
};
