export type Role =
  | 'Administrator'
  | 'Manager'
  | 'Editor'
  | 'Creator'
  | 'Viewer'
  | 'Restricted Viewer'

export type Permission = 'create' | 'edit' | 'delete' | 'view' | 'manage_users'

export const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  Administrator:      ['create', 'edit', 'delete', 'view', 'manage_users'],
  Manager:            ['create', 'edit', 'delete', 'view'],
  Editor:             ['create', 'edit', 'view'],
  Creator:            ['create', 'view'],
  Viewer:             ['view'],
  'Restricted Viewer':['view'],
}

export function can(role: Role, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false
}
