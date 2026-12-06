import type { StaffRole, UserRole } from "@/types/domain";

export type Permission =
  | "admin:access"
  | "properties:read_private"
  | "properties:create"
  | "properties:edit"
  | "properties:publish"
  | "properties:archive"
  | "leads:read"
  | "leads:update"
  | "leads:assign"
  | "leads:export"
  | "visits:read"
  | "visits:manage"
  | "submissions:review"
  | "media:upload"
  | "blog:manage"
  | "locations:manage"
  | "analytics:read"
  | "team:manage"
  | "settings:manage"
  | "audit:read";

export const STAFF_ROLES: ReadonlySet<StaffRole> = new Set([
  "super_admin",
  "admin",
  "sales_executive",
  "content_manager",
]);

const ROLE_PERMISSIONS: Record<UserRole, ReadonlySet<Permission>> = {
  super_admin: new Set<Permission>([
    "admin:access",
    "properties:read_private",
    "properties:create",
    "properties:edit",
    "properties:publish",
    "properties:archive",
    "leads:read",
    "leads:update",
    "leads:assign",
    "leads:export",
    "visits:read",
    "visits:manage",
    "submissions:review",
    "media:upload",
    "blog:manage",
    "locations:manage",
    "analytics:read",
    "team:manage",
    "settings:manage",
    "audit:read",
  ]),
  admin: new Set<Permission>([
    "admin:access",
    "properties:read_private",
    "properties:create",
    "properties:edit",
    "properties:publish",
    "properties:archive",
    "leads:read",
    "leads:update",
    "leads:assign",
    "leads:export",
    "visits:read",
    "visits:manage",
    "submissions:review",
    "media:upload",
    "blog:manage",
    "locations:manage",
    "analytics:read",
    "audit:read",
  ]),
  sales_executive: new Set<Permission>([
    "admin:access",
    "properties:read_private",
    "leads:read",
    "leads:update",
    "visits:read",
    "visits:manage",
    "analytics:read",
  ]),
  content_manager: new Set<Permission>([
    "admin:access",
    "properties:create",
    "properties:edit",
    "media:upload",
    "blog:manage",
    "locations:manage",
  ]),
  customer: new Set<Permission>([]),
};

export function isStaffRole(role: UserRole | undefined | null): role is StaffRole {
  return Boolean(role && STAFF_ROLES.has(role as StaffRole));
}

export function hasPermission(role: UserRole | undefined | null, permission: Permission): boolean {
  if (!role) return false;
  return ROLE_PERMISSIONS[role]?.has(permission) ?? false;
}

export function getRoleLabel(role: UserRole): string {
  switch (role) {
    case "super_admin":
      return "Super Administrator";
    case "admin":
      return "Administrator";
    case "sales_executive":
      return "Sales Executive";
    case "content_manager":
      return "Content Manager";
    case "customer":
      return "Registered Customer";
  }
}
