/* eslint-disable  */
// @ts-nocheck

export const PERMISSION_GROUPS = [
  {
    label: "Content",
    permissions: [
      { value: "read", label: "Read", description: "View books, categories, and events" },
      { value: "write", label: "Write", description: "Create and edit content" },
      { value: "delete", label: "Delete", description: "Remove content" },
    ],
  },
  {
    label: "Administration",
    permissions: [
      { value: "manage_users", label: "Manage users", description: "View, suspend, and delete user accounts" },
      { value: "manage_roles", label: "Manage roles", description: "Create, edit, and delete roles" },
    ],
  },
] as const

export const ALL_PERMISSIONS: string[] = PERMISSION_GROUPS.flatMap((g) =>
  g.permissions.map((p) => p.value)
)

export const permissionLabel = (value: string): string =>
  ALL_PERMISSIONS.includes(value)
    ? PERMISSION_GROUPS.flatMap((g) => g.permissions).find((p) => p.value === value)?.label ?? value
    : value
