// Mirrors backend/src/utils/permission.ts role list + the hierarchy checks in
// backend/src/modules/users/users.service.ts (allowedRolesToCreate / allowedToAssign /
// allowedToManage). Kept in one place so the create/assign/manage rules can't drift
// between the list page and the drawer form.

export const ALL_ROLES = [
  "mastersuperadmin",
  "owner",
  "manager",
  "waiter",
  "kitchen",
  "cashier",
  "customer",
] as const;

export type StaffRole = (typeof ALL_ROLES)[number];

export const ROLE_LABELS: Record<StaffRole, string> = {
  mastersuperadmin: "Super Admin",
  owner: "Owner",
  manager: "Manager",
  waiter: "Waiter",
  kitchen: "Kitchen",
  cashier: "Cashier",
  customer: "Customer",
};

export const ROLE_COLORS: Record<StaffRole, string> = {
  mastersuperadmin: "magenta",
  owner: "gold",
  manager: "blue",
  waiter: "green",
  kitchen: "volcano",
  cashier: "purple",
  customer: "default",
};

/** Roles a given creator role is allowed to create (users.service.ts#allowedRolesToCreate). */
export const ASSIGNABLE_ROLES: Partial<Record<StaffRole, StaffRole[]>> = {
  mastersuperadmin: [...ALL_ROLES],
  owner: ["manager", "waiter", "kitchen", "cashier", "customer"],
  manager: ["waiter", "kitchen", "cashier", "customer"],
};

/** Roles a given creator role is allowed to manage/edit (users.service.ts#allowedToManage). */
export const MANAGEABLE_ROLES: Partial<Record<StaffRole, StaffRole[]>> = {
  mastersuperadmin: [...ALL_ROLES],
  owner: ["owner", "manager", "waiter", "kitchen", "cashier", "customer"],
  manager: ["manager", "waiter", "kitchen", "cashier", "customer"],
};
