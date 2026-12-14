export type ProjectBeneficiarySeedRow = {
  sn: number;
  projectArea: "Mbandazi" | "Gasagara" | "Ruhanga" | "Bisenga" | "Kinyana";
  village: string | null;
  cell: "Mbandazi" | "Gasagara" | "Ruhanga" | "Bisenga" | "Kinyana";
  fullName: string;
  gender: "Male" | "Female" | null;
  nationalId: string | null;
  iherena: string;
  executiveRole: string | null;
  cooperativeName:
    | "ABADAHIRWA"
    | "ICYEREKEZO"
    | "ABAHUJE IMBARAGA"
    | "INDASHIKIRWA"
    | "ABUNZEBUMWE"
    | "UBUMWE"
    | "UMUCYO";
  phone: string | null;
};

export type CooperativeCommitteeMemberSeed = {
  position: "President" | "Vice President" | "Treasurer" | "Secretary & Advisor";
  fullName: string;
  phone: string | null;
  remark: string | null;
};

export type ProjectCooperativeSeedRow = {
  code: string;
  name:
    | "ABAHUJE IMBARAGA"
    | "UBUMWE"
    | "UMUCYO"
    | "ABADAHIRWA"
    | "ICYEREKEZO"
    | "INDASHIKIRWA"
    | "ABUNZEBUMWE";
  projectArea: "Mbandazi" | "Gasagara" | "Ruhanga" | "Bisenga" | "Kinyana";
  district: "Gasabo";
  districtCode: "RW-D-02";
  sector: "Rusororo";
  sectorCode: "RW-S-024";
  cellCode: string;
  memberCount: number;
  maxMembers: number;
  meeting1: string;
  meeting2: string;
  executiveCommittee: CooperativeCommitteeMemberSeed[];
};

export type ProjectAreaSummarySeed = {
  projectArea: "Mbandazi" | "Gasagara" | "Ruhanga" | "Bisenga" | "Kinyana";
  sourceFile: string;
  totalBeneficiaries: number;
  male: number;
  female: number;
  genderNotStated: number;
  validNationalIds: number;
  missingOrInvalidIds: number;
};

export const PROJECT_ADMINISTRATIVE_LOCATION = {
  district: "Gasabo",
  districtCode: "RW-D-02",
  sector: "Rusororo",
  sectorCode: "RW-S-024",
  cells: {
    Bisenga: "RW-C-0107",
    Gasagara: "RW-C-0108",
    Kinyana: "RW-C-0111",
    Mbandazi: "RW-C-0112",
    Ruhanga: "RW-C-0114",
  },
} as const;

export const PROJECT_AREA_SUMMARIES: ProjectAreaSummarySeed[] = [
  {
    projectArea: "Mbandazi",
    sourceFile: "ABAZAFATA INGURUBE,COHORT 1 (1) Mbandazi.xlsx",
    totalBeneficiaries: 34,
    male: 18,
    female: 16,
    genderNotStated: 0,
    validNationalIds: 34,
    missingOrInvalidIds: 0,
  },
  {
    projectArea: "Gasagara",
    sourceFile: "ABAZAHABWA INGURUBE GASAGARA.xlsx",
    totalBeneficiaries: 14,
    male: 5,
    female: 8,
    genderNotStated: 1,
    validNationalIds: 13,
    missingOrInvalidIds: 1,
  },
  {
    projectArea: "Ruhanga",
    sourceFile: "Abazahabwa ingurube ikiciro cya 1 Ruhanga.xlsx",
    totalBeneficiaries: 31,
    male: 13,
    female: 17,
    genderNotStated: 1,
    validNationalIds: 30,
    missingOrInvalidIds: 1,
  },
  {
    projectArea: "Bisenga",
    sourceFile: "BISENGA PIGS.xlsx",
    totalBeneficiaries: 13,
    male: 8,
    female: 5,
    genderNotStated: 0,
    validNationalIds: 13,
    missingOrInvalidIds: 0,
  },
  {
    projectArea: "Kinyana",
    sourceFile: "KINYANA FINAL Beneficiary Form (5) (1).xlsx",
    totalBeneficiaries: 8,
    male: 3,
    female: 5,
    genderNotStated: 0,
    validNationalIds: 8,
    missingOrInvalidIds: 0,
  },
];

export const PROJECT_COOPERATIVES_DATASET: ProjectCooperativeSeedRow[] = [
  {
    code: "COOP-GAS-01",
    name: "ABAHUJE IMBARAGA",
    projectArea: "Gasagara",
    district: "Gasabo",
    districtCode: "RW-D-02",
    sector: "Rusororo",
    sectorCode: "RW-S-024",
    cellCode: "RW-C-0108",
    memberCount: 14,
    maxMembers: 15,
    meeting1: "Thursday of the first week of each month",
    meeting2: "Last Thursday of each month",
    executiveCommittee: [
      { position: "President", fullName: "RUNYANGE Didas", phone: "+250786636770", remark: null },
      { position: "Vice President", fullName: "TUYISENGE Xavier", phone: "+250798388815", remark: null },
      { position: "Treasurer", fullName: "TWAGIRAYEZU Jean Claude", phone: "+250785649149", remark: null },
      { position: "Secretary & Advisor", fullName: "UWIZEYE Marie Odette", phone: "+250783865101", remark: null },
    ],
  },
  {
    code: "COOP-BIS-02",
    name: "UBUMWE",
    projectArea: "Bisenga",
    district: "Gasabo",
    districtCode: "RW-D-02",
    sector: "Rusororo",
    sectorCode: "RW-S-024",
    cellCode: "RW-C-0107",
    memberCount: 13,
    maxMembers: 15,
    meeting1: "Sunday of the first week of each month",
    meeting2: "Sunday (week of the month to be confirmed)",
    executiveCommittee: [
      { position: "President", fullName: "NSENGIMANA Olivier", phone: "+250787914429", remark: null },
      { position: "Vice President", fullName: "MUHIGWA Jean Baptiste", phone: "+250789546217", remark: null },
      { position: "Treasurer", fullName: "UWINEZA Odette", phone: "+250783843074", remark: null },
      {
        position: "Secretary & Advisor",
        fullName: "NTAKIRUTIMANA",
        phone: "+250791169121",
        remark: "Given name not provided",
      },
    ],
  },
  {
    code: "COOP-KIN-03",
    name: "UMUCYO",
    projectArea: "Kinyana",
    district: "Gasabo",
    districtCode: "RW-D-02",
    sector: "Rusororo",
    sectorCode: "RW-S-024",
    cellCode: "RW-C-0111",
    memberCount: 8,
    maxMembers: 15,
    meeting1: "Friday of the first week of each month",
    meeting2: "Friday of the third week of each month",
    executiveCommittee: [
      { position: "President", fullName: "HAKIZIMANA Jean Baptiste", phone: "+250726680314", remark: null },
      { position: "Vice President", fullName: "UWIHANGANYE Ignace", phone: "+250786896403", remark: null },
      { position: "Treasurer", fullName: "NYIRASAFARI Gaudence", phone: "+250794960107", remark: null },
      { position: "Secretary & Advisor", fullName: "UWIMANA Francine", phone: "+250788226837", remark: null },
    ],
  },
  {
    code: "COOP-MBA-04",
    name: "ABADAHIRWA",
    projectArea: "Mbandazi",
    district: "Gasabo",
    districtCode: "RW-D-02",
    sector: "Rusororo",
    sectorCode: "RW-S-024",
    cellCode: "RW-C-0112",
    memberCount: 18,
    maxMembers: 18,
    meeting1: "Sunday of the second week of each month",
    meeting2: "Sunday of the last week of each month",
    executiveCommittee: [
      { position: "President", fullName: "NDAYISENGA Leonidas", phone: "+250782776871", remark: null },
      { position: "Vice President", fullName: "NTIRENGANYA Israel", phone: "+250793657119", remark: null },
      { position: "Treasurer", fullName: "KWIZERA Shabou", phone: null, remark: "Phone not yet provided" },
      { position: "Secretary & Advisor", fullName: "SHUMBUSHO Fidele", phone: "+250788262283", remark: null },
    ],
  },
  {
    code: "COOP-MBA-05",
    name: "ICYEREKEZO",
    projectArea: "Mbandazi",
    district: "Gasabo",
    districtCode: "RW-D-02",
    sector: "Rusororo",
    sectorCode: "RW-S-024",
    cellCode: "RW-C-0112",
    memberCount: 17,
    maxMembers: 17,
    meeting1: "15th of each month",
    meeting2: "30th of each month",
    executiveCommittee: [
      { position: "President", fullName: "HATEGEKIMANA Daniel", phone: "+250784845894", remark: null },
      { position: "Vice President", fullName: "AYUBUSA Aphrodice", phone: "+250781653208", remark: null },
      { position: "Treasurer", fullName: "NYIRASANGWA Claudette", phone: "+250788985103", remark: null },
      { position: "Secretary & Advisor", fullName: "UWITONZE Hoziana", phone: "+250783827401", remark: null },
    ],
  },
  {
    code: "COOP-RUH-06",
    name: "INDASHIKIRWA",
    projectArea: "Ruhanga",
    district: "Gasabo",
    districtCode: "RW-D-02",
    sector: "Rusororo",
    sectorCode: "RW-S-024",
    cellCode: "RW-C-0114",
    memberCount: 15,
    maxMembers: 15,
    meeting1: "Thursday of the first week of each month",
    meeting2: "Thursday of the last week of each month",
    executiveCommittee: [
      { position: "President", fullName: "NIYOSENGA Albert", phone: "+250788640180", remark: null },
      { position: "Vice President", fullName: "BYIRINGIRO Dieudonne", phone: "+250788346238", remark: null },
      { position: "Treasurer", fullName: "NIYONSABA Bernadette", phone: "+250796613222", remark: null },
      { position: "Secretary & Advisor", fullName: "HAKIZIMANA Osuarde", phone: "+250788711629", remark: null },
    ],
  },
  {
    code: "COOP-RUH-07",
    name: "ABUNZEBUMWE",
    projectArea: "Ruhanga",
    district: "Gasabo",
    districtCode: "RW-D-02",
    sector: "Rusororo",
    sectorCode: "RW-S-024",
    cellCode: "RW-C-0114",
    memberCount: 15,
    maxMembers: 15,
    meeting1: "Thursday of the first week of each month",
    meeting2: "Thursday of the last week of each month",
    executiveCommittee: [
      { position: "President", fullName: "NKUBITO Pascal", phone: "+250783830607", remark: null },
      { position: "Vice President", fullName: "UWAMAHORO Rehema", phone: "+250782634830", remark: null },
      { position: "Treasurer", fullName: "URORABAGENDA Costasie", phone: "+250783729993", remark: null },
      { position: "Secretary & Advisor", fullName: "BAYIHORERE Pierre", phone: "+250794885748", remark: null },
    ],
  },
];

export const PROJECT_BENEFICIARIES_DATASET: ProjectBeneficiarySeedRow[] = [
  // 1-34: Mbandazi
  { sn: 1, projectArea: "Mbandazi", village: "Cyeru", cell: "Mbandazi", fullName: "MUSABYIMANA Nadine", gender: "Female", nationalId: "1199670201472082", iherena: "2751853", executiveRole: null, cooperativeName: "ABADAHIRWA", phone: null },
  { sn: 2, projectArea: "Mbandazi", village: "Karambo", cell: "Mbandazi", fullName: "NDAYISENGA Leonidas", gender: "Male", nationalId: "1198480024670062", iherena: "2757634", executiveRole: "President", cooperativeName: "ABADAHIRWA", phone: "+250782776871" },
  { sn: 3, projectArea: "Mbandazi", village: "Karambo", cell: "Mbandazi", fullName: "NTIVUGURUZWA Felicien", gender: "Male", nationalId: "1197380007711007", iherena: "2751824", executiveRole: null, cooperativeName: "ABADAHIRWA", phone: null },
  { sn: 4, projectArea: "Mbandazi", village: "Karambo", cell: "Mbandazi", fullName: "MURANGIRA Venant", gender: "Male", nationalId: "1197180019603085", iherena: "2757626", executiveRole: null, cooperativeName: "ABADAHIRWA", phone: null },
  { sn: 5, projectArea: "Mbandazi", village: "Karambo", cell: "Mbandazi", fullName: "SHUMBUSHO Fidele", gender: "Male", nationalId: "1197880057028011", iherena: "2757657", executiveRole: "Secretary & Advisor", cooperativeName: "ABADAHIRWA", phone: "+250788262283" },
  { sn: 6, projectArea: "Mbandazi", village: "Karambo", cell: "Mbandazi", fullName: "NTIRENGANYA Israel", gender: "Male", nationalId: "1198980069325079", iherena: "2751770", executiveRole: "Vice President", cooperativeName: "ABADAHIRWA", phone: "+250793657119" },
  { sn: 7, projectArea: "Mbandazi", village: "Karambo", cell: "Mbandazi", fullName: "MIGABO Time", gender: "Male", nationalId: "1200380119738008", iherena: "2751848", executiveRole: null, cooperativeName: "ABADAHIRWA", phone: null },
  { sn: 8, projectArea: "Mbandazi", village: "Karambo", cell: "Mbandazi", fullName: "UWASE Rosine", gender: "Female", nationalId: "1200070280162056", iherena: "2751793", executiveRole: null, cooperativeName: "ABADAHIRWA", phone: null },
  { sn: 9, projectArea: "Mbandazi", village: "Karambo", cell: "Mbandazi", fullName: "DUSINGIZIMANA Marthe", gender: "Female", nationalId: "1199270181768039", iherena: "2757633", executiveRole: null, cooperativeName: "ABADAHIRWA", phone: null },
  { sn: 10, projectArea: "Mbandazi", village: "Karambo", cell: "Mbandazi", fullName: "HABARUGIRA Eric", gender: "Male", nationalId: "1199480141315002", iherena: "2757656", executiveRole: null, cooperativeName: "ABADAHIRWA", phone: null },
  { sn: 11, projectArea: "Mbandazi", village: "Karambo", cell: "Mbandazi", fullName: "UZABAKIRIHO Oliver", gender: "Male", nationalId: "1199480124007009", iherena: "2751802", executiveRole: null, cooperativeName: "ABADAHIRWA", phone: null },
  { sn: 12, projectArea: "Mbandazi", village: "Karambo", cell: "Mbandazi", fullName: "UWASE Leonie", gender: "Female", nationalId: "1200670092121074", iherena: "2751772", executiveRole: null, cooperativeName: "ABADAHIRWA", phone: null },
  { sn: 13, projectArea: "Mbandazi", village: "Karambo", cell: "Mbandazi", fullName: "MUKAHIGIRO Genereuse", gender: "Female", nationalId: "1196070003466080", iherena: "2757580", executiveRole: null, cooperativeName: "ABADAHIRWA", phone: null },
  { sn: 14, projectArea: "Mbandazi", village: "Karambo", cell: "Mbandazi", fullName: "KWIZERA Shabu", gender: "Male", nationalId: "1200380037377027", iherena: "2757653", executiveRole: "Treasurer", cooperativeName: "ABADAHIRWA", phone: null },
  { sn: 15, projectArea: "Mbandazi", village: "Karambo", cell: "Mbandazi", fullName: "MUKAHIRWA Dativa", gender: "Female", nationalId: "1199870035749033", iherena: "2751771", executiveRole: null, cooperativeName: "ABADAHIRWA", phone: null },
  { sn: 16, projectArea: "Mbandazi", village: "Kataruha", cell: "Mbandazi", fullName: "NYIRASANGWA Claudette", gender: "Female", nationalId: "1198370016518041", iherena: "2757650", executiveRole: "Treasurer", cooperativeName: "ICYEREKEZO", phone: "+250788985103" },
  { sn: 17, projectArea: "Mbandazi", village: "Kataruha", cell: "Mbandazi", fullName: "MUKAZAYIRE Clementine", gender: "Female", nationalId: "1199070197264087", iherena: "2751774", executiveRole: null, cooperativeName: "ICYEREKEZO", phone: null },
  { sn: 18, projectArea: "Mbandazi", village: "Kataruha", cell: "Mbandazi", fullName: "UWAMAHORO Marie Claire", gender: "Female", nationalId: "1199070167582083", iherena: "2757654", executiveRole: null, cooperativeName: "ICYEREKEZO", phone: null },
  { sn: 19, projectArea: "Mbandazi", village: "Kataruha", cell: "Mbandazi", fullName: "MAJORO Jean Pierre", gender: "Male", nationalId: "1198080016049056", iherena: "2751809", executiveRole: null, cooperativeName: "ICYEREKEZO", phone: null },
  { sn: 20, projectArea: "Mbandazi", village: "Kataruha", cell: "Mbandazi", fullName: "RURANGWA Fulgence", gender: "Male", nationalId: "1196680004417081", iherena: "2757589", executiveRole: null, cooperativeName: "ICYEREKEZO", phone: null },
  { sn: 21, projectArea: "Mbandazi", village: "Kataruha", cell: "Mbandazi", fullName: "MUTABAZI Jean Bosco", gender: "Male", nationalId: "1199480118956032", iherena: "2757606", executiveRole: null, cooperativeName: "ICYEREKEZO", phone: null },
  { sn: 22, projectArea: "Mbandazi", village: "Mugeyo", cell: "Mbandazi", fullName: "UWIMANA Vestine", gender: "Female", nationalId: "1197370096916055", iherena: "2751775", executiveRole: null, cooperativeName: "ICYEREKEZO", phone: null },
  { sn: 23, projectArea: "Mbandazi", village: "Mugeyo", cell: "Mbandazi", fullName: "BARINDA Emmanuel", gender: "Male", nationalId: "1197980013091089", iherena: "2751856", executiveRole: null, cooperativeName: "ICYEREKEZO", phone: null },
  { sn: 24, projectArea: "Mbandazi", village: "Mugeyo", cell: "Mbandazi", fullName: "MUKANTAGARA Francoise", gender: "Female", nationalId: "1197770010353024", iherena: "2757645", executiveRole: null, cooperativeName: "ICYEREKEZO", phone: null },
  { sn: 25, projectArea: "Mbandazi", village: "Mugeyo", cell: "Mbandazi", fullName: "ABANDIBAKOBWA Pacifique", gender: "Female", nationalId: "1199770024256015", iherena: "2751857", executiveRole: null, cooperativeName: "ICYEREKEZO", phone: null },
  { sn: 26, projectArea: "Mbandazi", village: "Mugeyo", cell: "Mbandazi", fullName: "YANKURIJE Violette", gender: "Female", nationalId: "1199370157255007", iherena: "2751781", executiveRole: null, cooperativeName: "ICYEREKEZO", phone: null },
  { sn: 27, projectArea: "Mbandazi", village: "Mugeyo", cell: "Mbandazi", fullName: "RIBARIMANA Jean Claude", gender: "Male", nationalId: "1198580016391128", iherena: "2751816", executiveRole: null, cooperativeName: "ICYEREKEZO", phone: null },
  { sn: 28, projectArea: "Mbandazi", village: "Rugarama", cell: "Mbandazi", fullName: "NTIRENGANYA Thomas", gender: "Male", nationalId: "1199280046746077", iherena: "2757628", executiveRole: null, cooperativeName: "ABADAHIRWA", phone: null },
  { sn: 29, projectArea: "Mbandazi", village: "Rugarama", cell: "Mbandazi", fullName: "MUKAGASANA Beatrice", gender: "Female", nationalId: "1197470045038054", iherena: "2751798", executiveRole: null, cooperativeName: "ABADAHIRWA", phone: null },
  { sn: 30, projectArea: "Mbandazi", village: "Rugarama", cell: "Mbandazi", fullName: "NISHIMWE Pascal", gender: "Male", nationalId: "1198380016507146", iherena: "2751792", executiveRole: null, cooperativeName: "ABADAHIRWA", phone: null },
  { sn: 31, projectArea: "Mbandazi", village: "Samuduha", cell: "Mbandazi", fullName: "HATEGEKIMANA Daniel", gender: "Male", nationalId: "1198480017626023", iherena: "2751829", executiveRole: "President", cooperativeName: "ICYEREKEZO", phone: "+250784845894" },
  { sn: 32, projectArea: "Mbandazi", village: "Samuduha", cell: "Mbandazi", fullName: "AYUBUSA Aphrodice", gender: "Male", nationalId: "1198580187630013", iherena: "2751785", executiveRole: "Vice President", cooperativeName: "ICYEREKEZO", phone: "+250781653208" },
  { sn: 33, projectArea: "Mbandazi", village: "Samuduha", cell: "Mbandazi", fullName: "UWITONZE Hoziana", gender: "Female", nationalId: "1199970125914142", iherena: "2757638", executiveRole: "Secretary & Advisor", cooperativeName: "ICYEREKEZO", phone: "+250783827401" },
  { sn: 34, projectArea: "Mbandazi", village: "Samuduha", cell: "Mbandazi", fullName: "NYIRAMANA Eugenie", gender: "Female", nationalId: "1196870059030076", iherena: "2757575", executiveRole: null, cooperativeName: "ICYEREKEZO", phone: null },

  // 35-48: Gasagara -> ABAHUJE IMBARAGA
  { sn: 35, projectArea: "Gasagara", village: "Agatare", cell: "Gasagara", fullName: "Delphine UWAMAHORO", gender: "Female", nationalId: "1198370016190093", iherena: "2751854", executiveRole: null, cooperativeName: "ABAHUJE IMBARAGA", phone: null },
  { sn: 36, projectArea: "Gasagara", village: "Agatare", cell: "Gasagara", fullName: "PHILOMENE KARUBERA", gender: "Female", nationalId: "1198370021172066", iherena: "2751841", executiveRole: null, cooperativeName: "ABAHUJE IMBARAGA", phone: null },
  { sn: 37, projectArea: "Gasagara", village: "Agatare", cell: "Gasagara", fullName: "RUNYANGE DIDACE", gender: "Male", nationalId: "1198880011589063", iherena: "2757582", executiveRole: "President", cooperativeName: "ABAHUJE IMBARAGA", phone: "+250786636770" },
  { sn: 38, projectArea: "Gasagara", village: "Agatare", cell: "Gasagara", fullName: "UWIZEYE MARI ODETTE", gender: "Female", nationalId: "1196770004425096", iherena: "2751787", executiveRole: "Secretary & Advisor", cooperativeName: "ABAHUJE IMBARAGA", phone: "+250783865101" },
  { sn: 39, projectArea: "Gasagara", village: "Agatare", cell: "Gasagara", fullName: "UMUGWANEZA VINE", gender: "Female", nationalId: "1200270131053271", iherena: "2757646", executiveRole: null, cooperativeName: "ABAHUJE IMBARAGA", phone: null },
  { sn: 40, projectArea: "Gasagara", village: "Kamasasa", cell: "Gasagara", fullName: "SUBIKO MARC", gender: "Male", nationalId: "1195580002005092", iherena: "2751760", executiveRole: null, cooperativeName: "ABAHUJE IMBARAGA", phone: null },
  { sn: 41, projectArea: "Gasagara", village: "Kamasasa", cell: "Gasagara", fullName: "Jean Claude TWAGIRAYEZU", gender: "Male", nationalId: "1197480008170099", iherena: "2757598", executiveRole: "Treasurer", cooperativeName: "ABAHUJE IMBARAGA", phone: "+250785649149" },
  { sn: 42, projectArea: "Gasagara", village: "Kamasasa", cell: "Gasagara", fullName: "Abubakari SEBAHIRE", gender: "Male", nationalId: "1198080015789041", iherena: "2757659", executiveRole: null, cooperativeName: "ABAHUJE IMBARAGA", phone: null },
  { sn: 43, projectArea: "Gasagara", village: "Kamasasa", cell: "Gasagara", fullName: "Alphonsine MUKABAYUNDO", gender: "Female", nationalId: "1197770113460002", iherena: "2751823", executiveRole: null, cooperativeName: "ABAHUJE IMBARAGA", phone: null },
  { sn: 44, projectArea: "Gasagara", village: "Kamasasa", cell: "Gasagara", fullName: "MVUKIYEHE Eric", gender: "Male", nationalId: "1197080006370017", iherena: "2757583", executiveRole: null, cooperativeName: "ABAHUJE IMBARAGA", phone: null },
  { sn: 45, projectArea: "Gasagara", village: "Kamasasa", cell: "Gasagara", fullName: "MUKAGATARE Josianne", gender: "Female", nationalId: "1197870012346158", iherena: "2757635", executiveRole: null, cooperativeName: "ABAHUJE IMBARAGA", phone: null },
  { sn: 46, projectArea: "Gasagara", village: "Rugagi", cell: "Gasagara", fullName: "REBECCA BARAKAGWIRA", gender: "Female", nationalId: "1199970119965004", iherena: "2757581", executiveRole: null, cooperativeName: "ABAHUJE IMBARAGA", phone: null },
  { sn: 47, projectArea: "Gasagara", village: null, cell: "Gasagara", fullName: "TUYISENGE Xavier", gender: null, nationalId: null, iherena: "2757636", executiveRole: "Vice President", cooperativeName: "ABAHUJE IMBARAGA", phone: "+250798388815" },
  { sn: 48, projectArea: "Gasagara", village: "Rugagi", cell: "Gasagara", fullName: "MUGOREWASE Immaculee", gender: "Female", nationalId: "1199870021189003", iherena: "2757627", executiveRole: null, cooperativeName: "ABAHUJE IMBARAGA", phone: null },

  // 49-79: Ruhanga (INDASHIKIRWA 15 + ABUNZEBUMWE 15 + NIYIBIKORA Edmond in Karambo/Mbandazi)
  { sn: 49, projectArea: "Ruhanga", village: "Ruhanga", cell: "Ruhanga", fullName: "MUKANA Sandrine", gender: "Female", nationalId: "1198670079806047", iherena: "2751799", executiveRole: null, cooperativeName: "INDASHIKIRWA", phone: null },
  { sn: 50, projectArea: "Ruhanga", village: "Ruhanga", cell: "Ruhanga", fullName: "AKIMANIZANYE Emertha", gender: "Female", nationalId: "1199270120104094", iherena: "2751842", executiveRole: null, cooperativeName: "INDASHIKIRWA", phone: null },
  { sn: 51, projectArea: "Ruhanga", village: "Ruhanga", cell: "Ruhanga", fullName: "NYIRABAGENZI Bonifride", gender: "Female", nationalId: "1196270033214051", iherena: "2751776", executiveRole: null, cooperativeName: "INDASHIKIRWA", phone: null },
  { sn: 52, projectArea: "Ruhanga", village: "Ruhanga", cell: "Ruhanga", fullName: "MUKARUBEGA Annociatha", gender: "Female", nationalId: "1196870005998003", iherena: "2751808", executiveRole: null, cooperativeName: "INDASHIKIRWA", phone: null },
  { sn: 53, projectArea: "Ruhanga", village: "Ruhanga", cell: "Ruhanga", fullName: "HAKIZIMANA Osward", gender: "Male", nationalId: "1197480005684196", iherena: "2751778", executiveRole: "Secretary & Advisor", cooperativeName: "INDASHIKIRWA", phone: "+250788711629" },
  { sn: 54, projectArea: "Ruhanga", village: "Ruhanga", cell: "Ruhanga", fullName: "NIYONSENGA Albert", gender: "Male", nationalId: "1198880128568199", iherena: "2751762", executiveRole: "President", cooperativeName: "INDASHIKIRWA", phone: "+250788640180" },
  { sn: 55, projectArea: "Ruhanga", village: "Ruhanga", cell: "Ruhanga", fullName: "NZASABIMFURA Paul", gender: "Male", nationalId: "1199880210899003", iherena: "2751817", executiveRole: null, cooperativeName: "INDASHIKIRWA", phone: null },
  { sn: 56, projectArea: "Ruhanga", village: "Mirama", cell: "Ruhanga", fullName: "BAYISENGE Joyce", gender: "Female", nationalId: "1199070167440068", iherena: "2751791", executiveRole: null, cooperativeName: "INDASHIKIRWA", phone: null },
  { sn: 57, projectArea: "Ruhanga", village: "Mirama", cell: "Ruhanga", fullName: "UWAMARIYA Vestine", gender: "Female", nationalId: "1198370032132061", iherena: "2751784", executiveRole: null, cooperativeName: "INDASHIKIRWA", phone: null },
  { sn: 58, projectArea: "Ruhanga", village: "Mirama", cell: "Ruhanga", fullName: "NYIRABAHIRE Petronire", gender: "Female", nationalId: "1198770064480023", iherena: "0336761", executiveRole: null, cooperativeName: "INDASHIKIRWA", phone: null },
  { sn: 59, projectArea: "Ruhanga", village: "Mirama", cell: "Ruhanga", fullName: "NIYONSABA Bernadette", gender: "Female", nationalId: "1198470192313255", iherena: "2751834", executiveRole: "Treasurer", cooperativeName: "INDASHIKIRWA", phone: "+250796613222" },
  { sn: 60, projectArea: "Ruhanga", village: "Nyagacyamo", cell: "Ruhanga", fullName: "SERUGENDO Jerome", gender: "Male", nationalId: "1198080074457092", iherena: "2751789", executiveRole: null, cooperativeName: "ABUNZEBUMWE", phone: null },
  { sn: 61, projectArea: "Ruhanga", village: "Nyagacyamo", cell: "Ruhanga", fullName: "SINDAYIGAYA Eric", gender: "Male", nationalId: "1198680183616094", iherena: "2751826", executiveRole: null, cooperativeName: "ABUNZEBUMWE", phone: null },
  { sn: 62, projectArea: "Ruhanga", village: "Nyagacyamo", cell: "Ruhanga", fullName: "UWIZEYIMANA Donatha", gender: "Female", nationalId: "1198770154355010", iherena: "2751811", executiveRole: null, cooperativeName: "ABUNZEBUMWE", phone: null },
  { sn: 63, projectArea: "Ruhanga", village: "Nyagacyamo", cell: "Ruhanga", fullName: "UKUNDIMANA Liberatha", gender: "Female", nationalId: "1197870005155160", iherena: "2751852", executiveRole: null, cooperativeName: "ABUNZEBUMWE", phone: null },
  { sn: 64, projectArea: "Ruhanga", village: "Nyagacyamo", cell: "Ruhanga", fullName: "MBONABIZA Theoneste", gender: "Male", nationalId: "1198580016693083", iherena: "188", executiveRole: "Vice President 1", cooperativeName: "ABUNZEBUMWE", phone: null },
  { sn: 65, projectArea: "Ruhanga", village: "Nyagacyamo", cell: "Ruhanga", fullName: "NTACYOBITAHO Augustin", gender: "Male", nationalId: "1195980003284057", iherena: "2751810", executiveRole: null, cooperativeName: "ABUNZEBUMWE", phone: null },
  { sn: 66, projectArea: "Ruhanga", village: "Nyagacyamo", cell: "Ruhanga", fullName: "BAYIHORERE Jean Pierre", gender: "Male", nationalId: "1198780113702005", iherena: "2751836", executiveRole: "Secretary & Advisor", cooperativeName: "ABUNZEBUMWE", phone: "+250794885748" },
  { sn: 67, projectArea: "Ruhanga", village: "Nyagacyamo", cell: "Ruhanga", fullName: "NYIRAHAKIZIMANA SUZANA", gender: "Female", nationalId: "1198170111721050", iherena: "2751835", executiveRole: null, cooperativeName: "ABUNZEBUMWE", phone: null },
  { sn: 68, projectArea: "Ruhanga", village: "Nyagacyamo", cell: "Ruhanga", fullName: "NKUBITO Pascal", gender: "Male", nationalId: "1195780002796170", iherena: "2751812", executiveRole: "President", cooperativeName: "ABUNZEBUMWE", phone: "+250783830607" },
  { sn: 69, projectArea: "Ruhanga", village: "Nyagacyamo", cell: "Ruhanga", fullName: "NIZEYIMANA Gabriel", gender: "Male", nationalId: "1196480071549085", iherena: "185", executiveRole: null, cooperativeName: "ABUNZEBUMWE", phone: null },
  { sn: 70, projectArea: "Ruhanga", village: "Nyagacyamo", cell: "Ruhanga", fullName: "URORABAGENDA Costasie", gender: "Female", nationalId: "1197570062404005", iherena: "2751825", executiveRole: "Treasurer", cooperativeName: "ABUNZEBUMWE", phone: "+250783729993" },
  { sn: 71, projectArea: "Ruhanga", village: "Nyagacyamo", cell: "Ruhanga", fullName: "NYIRASIKUBWABO Anathole", gender: "Female", nationalId: "1199070044750165", iherena: "2751815", executiveRole: null, cooperativeName: "ABUNZEBUMWE", phone: null },
  { sn: 72, projectArea: "Ruhanga", village: "Nyagacyamo", cell: "Ruhanga", fullName: "UWAMAHORO Rehema", gender: "Female", nationalId: "1198770170826186", iherena: "2751773", executiveRole: "Vice President", cooperativeName: "ABUNZEBUMWE", phone: "+250782634830" },
  { sn: 73, projectArea: "Ruhanga", village: "Ruhanga", cell: "Ruhanga", fullName: "Byiringiro Dieudone", gender: "Male", nationalId: "1199280138423140", iherena: "2751786", executiveRole: "Vice President", cooperativeName: "INDASHIKIRWA", phone: "+250788346238" },
  { sn: 74, projectArea: "Ruhanga", village: "Ruhanga", cell: "Ruhanga", fullName: "HIMBAZIMANA Sara", gender: "Female", nationalId: "1200170175963010", iherena: "2751761", executiveRole: null, cooperativeName: "INDASHIKIRWA", phone: null },
  { sn: 75, projectArea: "Ruhanga", village: "Ruhanga", cell: "Ruhanga", fullName: "MAZIBAYO Vestine", gender: "Female", nationalId: "1199370181732040", iherena: "2751797", executiveRole: null, cooperativeName: "INDASHIKIRWA", phone: null },
  { sn: 76, projectArea: "Ruhanga", village: "Ruhanga", cell: "Ruhanga", fullName: "NIMUKUZE Claudine", gender: "Female", nationalId: "1199670260639070", iherena: "183", executiveRole: null, cooperativeName: "ABUNZEBUMWE", phone: null },
  { sn: 77, projectArea: "Ruhanga", village: "Ruhanga", cell: "Ruhanga", fullName: "KWIZERA Aime", gender: "Male", nationalId: "1200880110523070", iherena: "2751858", executiveRole: null, cooperativeName: "INDASHIKIRWA", phone: null },
  { sn: 78, projectArea: "Ruhanga", village: "Ruhanga", cell: "Ruhanga", fullName: "Mukasagaga claudine", gender: null, nationalId: null, iherena: "2751832", executiveRole: null, cooperativeName: "ABUNZEBUMWE", phone: null },
  { sn: 79, projectArea: "Ruhanga", village: "Karambo", cell: "Mbandazi", fullName: "NIYIBIKORA Edmond", gender: "Male", nationalId: "1200880223037016", iherena: "2751821", executiveRole: null, cooperativeName: "ICYEREKEZO", phone: null },

  // 80-92: Bisenga -> UBUMWE
  { sn: 80, projectArea: "Bisenga", village: "Gasiza", cell: "Bisenga", fullName: "Olivier NSENGIMANA", gender: "Male", nationalId: "1198480017240107", iherena: "2751763", executiveRole: "President", cooperativeName: "UBUMWE", phone: "+250787914429" },
  { sn: 81, projectArea: "Bisenga", village: "Gasiza", cell: "Bisenga", fullName: "Anselme NSABUMUREMYI", gender: "Male", nationalId: "1197780061896021", iherena: "2751783", executiveRole: null, cooperativeName: "UBUMWE", phone: null },
  { sn: 82, projectArea: "Bisenga", village: "Gasiza", cell: "Bisenga", fullName: "Belancille NIYONTEZE", gender: "Female", nationalId: "1199470001149086", iherena: "2751849", executiveRole: null, cooperativeName: "UBUMWE", phone: null },
  { sn: 83, projectArea: "Bisenga", village: "Gasiza", cell: "Bisenga", fullName: "Jean Claude MASHYAKA", gender: "Male", nationalId: "1199280001602074", iherena: "2751794", executiveRole: null, cooperativeName: "UBUMWE", phone: null },
  { sn: 84, projectArea: "Bisenga", village: "Gasiza", cell: "Bisenga", fullName: "Jean Baptiste MUHIGIRWA", gender: "Male", nationalId: "1198280018486159", iherena: "2751827", executiveRole: "Vice President", cooperativeName: "UBUMWE", phone: "+250789546217" },
  { sn: 85, projectArea: "Bisenga", village: "Gasiza", cell: "Bisenga", fullName: "Damascene BWANAKWELI", gender: "Male", nationalId: "1198480126327036", iherena: "2751820", executiveRole: null, cooperativeName: "UBUMWE", phone: null },
  { sn: 86, projectArea: "Bisenga", village: "Bisenga", cell: "Bisenga", fullName: "NTIRENGANYA EMMANUEL", gender: "Male", nationalId: "1197880131916020", iherena: "2751804", executiveRole: null, cooperativeName: "UBUMWE", phone: null },
  { sn: 87, projectArea: "Bisenga", village: null, cell: "Bisenga", fullName: "Uwineza Odette", gender: "Female", nationalId: "1198270118563023", iherena: "2751837", executiveRole: "Treasurer", cooperativeName: "UBUMWE", phone: "+250783843074" },
  { sn: 88, projectArea: "Bisenga", village: null, cell: "Bisenga", fullName: "Hakizimana Jean Marie Vianney", gender: "Male", nationalId: "1198080140263013", iherena: "2751838", executiveRole: null, cooperativeName: "UBUMWE", phone: null },
  { sn: 89, projectArea: "Bisenga", village: null, cell: "Bisenga", fullName: "Ntakirutimana", gender: "Male", nationalId: "1199480175053046", iherena: "2751859", executiveRole: "Secretary & Advisor", cooperativeName: "UBUMWE", phone: "+250791169121" },
  { sn: 90, projectArea: "Bisenga", village: null, cell: "Bisenga", fullName: "Ingabire Marie Rose", gender: "Female", nationalId: "1198370148418097", iherena: "2751780", executiveRole: null, cooperativeName: "UBUMWE", phone: null },
  { sn: 91, projectArea: "Bisenga", village: null, cell: "Bisenga", fullName: "Akoyiremeye Yvonne", gender: "Female", nationalId: "1199070074242179", iherena: "2751840", executiveRole: null, cooperativeName: "UBUMWE", phone: null },
  { sn: 92, projectArea: "Bisenga", village: null, cell: "Bisenga", fullName: "Gasengayire Epiphanie", gender: "Female", nationalId: "1197170005267060", iherena: "2751853", executiveRole: null, cooperativeName: "UBUMWE", phone: null },

  // 93-100: Kinyana -> UMUCYO
  { sn: 93, projectArea: "Kinyana", village: "Kinyana", cell: "Kinyana", fullName: "UWIMANA FRANCINE", gender: "Female", nationalId: "1198170015071035", iherena: "2751855", executiveRole: "Secretary & Advisor", cooperativeName: "UMUCYO", phone: "+250788226837" },
  { sn: 94, projectArea: "Kinyana", village: "Kigabiro", cell: "Kinyana", fullName: "NYIRASAFARI GAUDENCE", gender: "Female", nationalId: "1197870012500076", iherena: "2751795", executiveRole: "Treasurer", cooperativeName: "UMUCYO", phone: "+250794960107" },
  { sn: 95, projectArea: "Kinyana", village: "Nyagisozi", cell: "Kinyana", fullName: "NGARAMBE WELLARS", gender: "Male", nationalId: "1197880012502130", iherena: "187", executiveRole: null, cooperativeName: "UMUCYO", phone: null },
  { sn: 96, projectArea: "Kinyana", village: "Nyagisozi", cell: "Kinyana", fullName: "MUKANDAYISENGA PASCALINE", gender: "Female", nationalId: "1198470017520018", iherena: "2751779", executiveRole: null, cooperativeName: "UMUCYO", phone: null },
  { sn: 97, projectArea: "Kinyana", village: "Busenyi", cell: "Kinyana", fullName: "NYIRIGIRA J.dedieur", gender: "Female", nationalId: "1197970010929364", iherena: "2751828", executiveRole: null, cooperativeName: "UMUCYO", phone: null },
  { sn: 98, projectArea: "Kinyana", village: "Kinyana", cell: "Kinyana", fullName: "HAKIZIMANA JEAN BAPTISTE", gender: "Male", nationalId: "1197380094015167", iherena: "199", executiveRole: "President", cooperativeName: "UMUCYO", phone: "+250726680314" },
  { sn: 99, projectArea: "Kinyana", village: "Kigabiro", cell: "Kinyana", fullName: "MUKANGANGO STEPHANIE", gender: "Female", nationalId: "1195770002425020", iherena: "2751819", executiveRole: null, cooperativeName: "UMUCYO", phone: null },
  { sn: 100, projectArea: "Kinyana", village: "Kigabiro", cell: "Kinyana", fullName: "UWIHANGANYE IGNACE", gender: "Male", nationalId: "1199480072956046", iherena: "2751788", executiveRole: "Vice President", cooperativeName: "UMUCYO", phone: "+250786896403" },
];
