/**
 * usePermissions
 *
 * Provides a clean API for checking what the current user is allowed to do.
 * Import this hook in any component that needs to gate UI by role/permission.
 *
 * Usage:
 *   const { can, role, isAtLeast } = usePermissions(currentUser);
 *   if (can('view:analytics')) { ... }
 *   if (isAtLeast('Manager')) { ... }
 */

import { useMemo } from 'react';
import type { User, Permission, UserRole } from '../types/user';
import { hasPermission, hasAllPermissions, hasAnyPermission, ROLE_PERMISSIONS } from '../types/user';

// Role hierarchy — higher index = more senior
const ROLE_HIERARCHY: UserRole[] = ['Staff', 'Manager', 'Executive', 'CEO'];

export interface PermissionsAPI {
  /** The current user's role */
  role: UserRole | null;
  /** All permissions for the current user */
  permissions: Permission[];
  /** Check a single permission */
  can: (permission: Permission) => boolean;
  /** Check that the user has ALL listed permissions */
  canAll: (permissions: Permission[]) => boolean;
  /** Check that the user has ANY of the listed permissions */
  canAny: (permissions: Permission[]) => boolean;
  /**
   * Returns true if the user's role is at least as senior as `minRole`.
   * e.g. isAtLeast('Manager') is true for Manager, Executive, and CEO.
   */
  isAtLeast: (minRole: UserRole) => boolean;
  /** Convenience booleans for common checks */
  isCEO: boolean;
  isExecutive: boolean;
  isManager: boolean;
  isStaff: boolean;
}

export function usePermissions(user: User | null): PermissionsAPI {
  return useMemo<PermissionsAPI>(() => {
    const role = user?.role ?? null;
    const permissions: Permission[] = role ? ROLE_PERMISSIONS[role] : [];

    const can = (permission: Permission) =>
      role ? hasPermission(role, permission) : false;

    const canAll = (perms: Permission[]) =>
      role ? hasAllPermissions(role, perms) : false;

    const canAny = (perms: Permission[]) =>
      role ? hasAnyPermission(role, perms) : false;

    const isAtLeast = (minRole: UserRole) => {
      if (!role) return false;
      return ROLE_HIERARCHY.indexOf(role) >= ROLE_HIERARCHY.indexOf(minRole);
    };

    return {
      role,
      permissions,
      can,
      canAll,
      canAny,
      isAtLeast,
      isCEO: role === 'CEO',
      isExecutive: role === 'Executive',
      isManager: role === 'Manager',
      isStaff: role === 'Staff',
    };
  }, [user]);
}
