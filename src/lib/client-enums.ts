export const Role = {
  SUPER_ADMIN: "SUPER_ADMIN",
  PROJECT_MANAGER: "PROJECT_MANAGER",
  CELL_MANAGER: "CELL_MANAGER",
  COOPERATIVE_LEADER: "COOPERATIVE_LEADER",
  COOPERATIVE_MEMBER: "COOPERATIVE_MEMBER",
  VETERINARIAN: "VETERINARIAN",
  FINANCE_OFFICER: "FINANCE_OFFICER",
} as const;

export type Role = (typeof Role)[keyof typeof Role];

export const PigHealthStatus = {
  HEALTHY: "HEALTHY",
  SICK: "SICK",
  UNDER_TREATMENT: "UNDER_TREATMENT",
  RECOVERED: "RECOVERED",
  CRITICAL: "CRITICAL",
  DECEASED: "DECEASED",
} as const;

export type PigHealthStatus =
  (typeof PigHealthStatus)[keyof typeof PigHealthStatus];

export const PigStatus = {
  ACTIVE: "ACTIVE",
  TRANSFERRED: "TRANSFERRED",
  RETURNED: "RETURNED",
  DECEASED: "DECEASED",
  INACTIVE: "INACTIVE",
  REGISTERED: "REGISTERED",
  PURCHASED: "PURCHASED",
  DISTRIBUTED: "DISTRIBUTED",
  GROWING: "GROWING",
  PREGNANT: "PREGNANT",
  DELIVERED: "DELIVERED",
  PIGLETS_RECORDED: "PIGLETS_RECORDED",
  PIGLETS_GROWING: "PIGLETS_GROWING",
  REPAYMENT: "REPAYMENT",
  RETURNED_PIGLETS: "RETURNED_PIGLETS",
  REDISTRIBUTED: "REDISTRIBUTED",
  SOLD: "SOLD",
} as const;

export type PigStatus = (typeof PigStatus)[keyof typeof PigStatus];

export const PigSex = {
  MALE: "MALE",
  FEMALE: "FEMALE",
} as const;

export type PigSex = (typeof PigSex)[keyof typeof PigSex];
