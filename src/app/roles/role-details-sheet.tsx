/* eslint-disable  */
// @ts-nocheck

"use client"

import * as React from "react"
import toast from "react-hot-toast"
import { IconLoader, IconSearch, IconUserMinus, IconUserPlus } from "@tabler/icons-react"

import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { Separator } from "@/components/ui/separator"

import { updateRoleApi } from "@/lib/api/roles"
import { getUsers } from "@/lib/api/user"
import { updateUser } from "@/lib/api/user"
import { PERMISSION_GROUPS } from "./permissions"

interface RoleLike {
  id: string
  name: string
  description: string
  permissions: string[]
  isSystem: boolean
  userCount: number
}

function initials(firstName?: string, lastName?: string) {
  return `${firstName?.[0] ?? ""}${lastName?.[0] ?? ""}`.toUpperCase() || "?"
}

export function RoleDetailsSheet({
  role,
  roles,
  token,
  open,
  onOpenChange,
  onChanged,
}: {
  role: RoleLike | null
  roles: RoleLike[]
  token?: string
  open: boolean
  onOpenChange: (open: boolean) => void
  onChanged: () => void
}) {
  const [editing, setEditing] = React.useState(false)
  const [saving, setSaving] = React.useState(false)
  const [name, setName] = React.useState("")
  const [description, setDescription] = React.useState("")
  const [permissions, setPermissions] = React.useState<string[]>([])

  const [members, setMembers] = React.useState<any[]>([])
  const [membersLoading, setMembersLoading] = React.useState(false)
  const [addQuery, setAddQuery] = React.useState("")
  const [addResults, setAddResults] = React.useState<any[]>([])
  const [addLoading, setAddLoading] = React.useState(false)

  React.useEffect(() => {
    if (!role) return
    setEditing(false)
    setName(role.name)
    setDescription(role.description ?? "")
    setPermissions(role.permissions ?? [])
  }, [role])

  const loadMembers = React.useCallback(() => {
    if (!role || !token) return
    setMembersLoading(true)
    getUsers({ page: 1, limit: 100, role: role.id }, token)
      .then((res) => setMembers(res?.data?.users ?? []))
      .catch(() => toast.error("Failed to load assigned users"))
      .finally(() => setMembersLoading(false))
  }, [role, token])

  React.useEffect(() => {
    if (open) loadMembers()
    else {
      setAddQuery("")
      setAddResults([])
    }
  }, [open, loadMembers])

  React.useEffect(() => {
    if (!open || !token || addQuery.trim().length < 2) {
      setAddResults([])
      return
    }
    setAddLoading(true)
    const handle = setTimeout(() => {
      getUsers({ page: 1, limit: 20, search: addQuery.trim() }, token)
        .then((res) => {
          const memberIds = new Set(members.map((m) => m._id))
          setAddResults((res?.data?.users ?? []).filter((u: any) => !memberIds.has(u._id)))
        })
        .catch(() => toast.error("Search failed"))
        .finally(() => setAddLoading(false))
    }, 300)
    return () => clearTimeout(handle)
  }, [addQuery, open, token, members])

  if (!role) return null

  const togglePermission = (perm: string) => {
    setPermissions((prev) =>
      prev.includes(perm) ? prev.filter((p) => p !== perm) : [...prev, perm]
    )
  }

  const handleSave = async () => {
    if (!name.trim()) {
      toast.error("Role name is required")
      return
    }
    setSaving(true)
    try {
      await updateRoleApi(
        { id: role.id, name: name.trim(), description, permissions },
        token
      )
      toast.success("Role updated")
      setEditing(false)
      onChanged()
    } catch (error: any) {
      toast.error(error?.message || "Failed to update role")
    } finally {
      setSaving(false)
    }
  }

  const addMember = async (user: any) => {
    try {
      await updateUser({ role: role.id }, user._id, token)
      toast.success(`${user.firstName} added to ${role.name}`)
      setAddQuery("")
      setAddResults([])
      loadMembers()
      onChanged()
    } catch (error: any) {
      toast.error(error?.message || "Failed to add user to role")
    }
  }

  const moveMember = async (userId: string, newRoleId: string) => {
    try {
      await updateUser({ role: newRoleId }, userId, token)
      toast.success("User moved to a different role")
      loadMembers()
      onChanged()
    } catch (error: any) {
      toast.error(error?.message || "Failed to move user")
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
        <SheetHeader>
          <div className="flex items-center gap-2">
            <SheetTitle>{role.name}</SheetTitle>
            {role.isSystem && <Badge variant="secondary">System role</Badge>}
          </div>
          <SheetDescription>
            {role.isSystem
              ? "Built-in role. Name and deletion are locked, but permissions can still be adjusted."
              : "Custom role. You can rename it, change its permissions, or assign it to users."}
          </SheetDescription>
        </SheetHeader>

        <div className="flex flex-col gap-6 px-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Details</Label>
              {!editing ? (
                <Button variant="outline" size="sm" onClick={() => setEditing(true)}>
                  Edit
                </Button>
              ) : (
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setEditing(false)
                      setName(role.name)
                      setDescription(role.description ?? "")
                      setPermissions(role.permissions ?? [])
                    }}
                  >
                    Cancel
                  </Button>
                  <Button size="sm" onClick={handleSave} disabled={saving}>
                    {saving ? "Saving..." : "Save"}
                  </Button>
                </div>
              )}
            </div>

            {editing ? (
              <div className="space-y-3">
                <div className="space-y-1">
                  <Label htmlFor="sheet-name">Name</Label>
                  <Input
                    id="sheet-name"
                    value={name}
                    disabled={role.isSystem}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="sheet-description">Description</Label>
                  <Textarea
                    id="sheet-description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="What is this role for?"
                  />
                </div>
                <div className="space-y-3">
                  <Label>Permissions</Label>
                  {PERMISSION_GROUPS.map((group) => (
                    <div key={group.label} className="space-y-2">
                      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                        {group.label}
                      </p>
                      {group.permissions.map((perm) => (
                        <div key={perm.value} className="flex items-start gap-2">
                          <Checkbox
                            id={`sheet-${perm.value}`}
                            checked={permissions.includes(perm.value)}
                            onCheckedChange={() => togglePermission(perm.value)}
                          />
                          <div className="grid gap-0.5">
                            <Label htmlFor={`sheet-${perm.value}`}>{perm.label}</Label>
                            <p className="text-xs text-muted-foreground">{perm.description}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  {role.description || "No description set."}
                </p>
                <div className="flex flex-wrap gap-1">
                  {role.permissions.length > 0 ? (
                    role.permissions.map((perm) => (
                      <Badge key={perm} variant="secondary">
                        {perm}
                      </Badge>
                    ))
                  ) : (
                    <span className="text-xs text-muted-foreground">No permissions assigned</span>
                  )}
                </div>
              </div>
            )}
          </div>

          <Separator />

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>Assigned users ({members.length})</Label>
            </div>

            <div className="relative">
              <IconSearch className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
              <Input
                className="pl-8"
                placeholder="Search people to add..."
                value={addQuery}
                onChange={(e) => setAddQuery(e.target.value)}
              />
            </div>

            {addLoading && <p className="text-xs text-muted-foreground">Searching...</p>}
            {addResults.length > 0 && (
              <div className="rounded-md border divide-y">
                {addResults.map((u) => (
                  <div key={u._id} className="flex items-center justify-between p-2">
                    <div className="flex items-center gap-2">
                      <Avatar className="size-7">
                        <AvatarFallback className="text-xs">
                          {initials(u.firstName, u.lastName)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="text-sm">
                        <p className="font-medium leading-none">
                          {u.firstName} {u.lastName}
                        </p>
                        <p className="text-xs text-muted-foreground">{u.email}</p>
                      </div>
                    </div>
                    <Button size="sm" variant="outline" onClick={() => addMember(u)}>
                      <IconUserPlus className="size-4" />
                      Add
                    </Button>
                  </div>
                ))}
              </div>
            )}

            <div className="rounded-md border divide-y">
              {membersLoading ? (
                <div className="p-3 space-y-2">
                  <Skeleton className="h-8 w-full" />
                  <Skeleton className="h-8 w-full" />
                </div>
              ) : members.length === 0 ? (
                <p className="p-3 text-sm text-muted-foreground">No users have this role yet.</p>
              ) : (
                members.map((m) => (
                  <div key={m._id} className="flex items-center justify-between p-2 gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <Avatar className="size-7">
                        <AvatarFallback className="text-xs">
                          {initials(m.firstName, m.lastName)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="text-sm min-w-0">
                        <p className="font-medium leading-none truncate">
                          {m.firstName} {m.lastName}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">{m.email}</p>
                      </div>
                    </div>
                    {roles.length > 1 && (
                      <Select onValueChange={(newRoleId) => moveMember(m._id, newRoleId)}>
                        <SelectTrigger size="sm" className="w-[130px]">
                          <IconUserMinus className="size-3.5" />
                          <SelectValue placeholder="Move to..." />
                        </SelectTrigger>
                        <SelectContent>
                          {roles
                            .filter((r) => r.id !== role.id)
                            .map((r) => (
                              <SelectItem key={r.id} value={r.id}>
                                {r.name}
                              </SelectItem>
                            ))}
                        </SelectContent>
                      </Select>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <SheetFooter>
          <SheetClose asChild>
            <Button variant="outline">Close</Button>
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
