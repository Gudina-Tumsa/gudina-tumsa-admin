/* eslint-disable  */
// @ts-nocheck

"use client"
import { AppSidebar } from "@/components/app-sidebar"
import { DataTable } from "./data-table"
import { useCallback, useEffect, useState } from "react"
import { useSelector } from "react-redux"
import { RootState } from "@/app/store/store"
import { getRoles } from "./../../lib/api/roles"
import { Skeleton } from "@/components/ui/skeleton"
import toast from "react-hot-toast"
import {
  SidebarInset,
  SidebarProvider,
} from "@/components/ui/sidebar"

interface RoleInterface {
  id: string;
  name: string;
  description: string;
  permissions: string[];
  isSystem: boolean;
  userCount: number;
}

export default function Page() {

  const [prevRoles, setRoles] = useState<RoleInterface[]>([])
  const [loading, setLoading] = useState(true)
  const user = useSelector((state: RootState) => state.user)

  const fetchRoles = useCallback(() => {
    if (!user.session?.token) return

    setLoading(true)
    getRoles({ page: 1, limit: 100 }, user.session.token).then((data) => {
      const _roles: RoleInterface[] = (data?.data?.roles ?? []).map((n) => ({
        id: n._id,
        name: n.name,
        description: n.description ?? "",
        permissions: n.permissions,
        isSystem: !!n.isSystem,
        userCount: n.userCount ?? 0,
      }))
      setRoles(_roles)
    }).catch((err: unknown) => {
      console.log(err)
      toast.error(err instanceof Error ? err.message : "Failed to load roles")
    }).finally(() => setLoading(false))
  }, [user.session?.token])

  useEffect(() => {
    fetchRoles()
  }, [fetchRoles]);

  return (
    <SidebarProvider
      style={
        {
          "--sidebar-width": "calc(var(--spacing) * 72)",
          "--header-height": "calc(var(--spacing) * 12)",
        } as React.CSSProperties
      }
    >
      <AppSidebar variant="inset" />
      <SidebarInset>

        <div className="flex flex-1 flex-col">
          <div className="@container/main flex flex-1 flex-col gap-2">
            <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
              <div className="flex flex-col gap-1 px-4 lg:px-6">
                <h1 className="text-2xl font-semibold">Roles</h1>
                <p className="text-sm text-muted-foreground">
                  Manage admin roles and the permissions they grant. Click a role to see who has it.
                </p>
              </div>

              {loading ? (
                <div className="flex flex-col gap-2 px-4 lg:px-6">
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-10 w-full" />
                </div>
              ) : prevRoles.length > 0 ? (
                <DataTable data={prevRoles} onRefresh={fetchRoles} />
              ) : (
                <div className="text-center text-muted">No roles found.</div>
              )}
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
