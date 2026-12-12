/* eslint-disable  */
// @ts-nocheck

"use client"

import * as React from "react"
import {
  IconChevronDown,
  IconChevronLeft,
  IconChevronRight,
  IconChevronsLeft,
  IconChevronsRight,
  IconDotsVertical,
  IconLayoutColumns,
  IconSearch,
  IconShieldLock,
} from "@tabler/icons-react"
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  SortingState,
  useReactTable,
  VisibilityState,
} from "@tanstack/react-table"
import toast from "react-hot-toast"
import { z } from "zod"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { createRole, type CreateRoleRequest } from "@/lib/api/roles"
import { useSelector } from "react-redux"
import { RootState } from "@/app/store/store"
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { PERMISSION_GROUPS } from "./permissions"
import { RoleDetailsSheet } from "./role-details-sheet"

export const schema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  permissions: z.array(z.string()),
  isSystem: z.boolean(),
  userCount: z.number(),
})

function PermissionPicker({
  selected,
  onToggle,
}: {
  selected: string[]
  onToggle: (perm: string) => void
}) {
  return (
    <div className="space-y-3">
      {PERMISSION_GROUPS.map((group) => (
        <div key={group.label} className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
            {group.label}
          </p>
          <div className="grid grid-cols-1 gap-2">
            {group.permissions.map((perm) => (
              <div key={perm.value} className="flex items-start gap-2">
                <Checkbox
                  id={perm.value}
                  checked={selected.includes(perm.value)}
                  onCheckedChange={() => onToggle(perm.value)}
                />
                <div className="grid gap-0.5">
                  <Label htmlFor={perm.value}>{perm.label}</Label>
                  <p className="text-xs text-muted-foreground">{perm.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

function CreateSection({ onCreated }: { onCreated: () => void }) {
  const [loading, setLoading] = React.useState(false)
  const [open, setOpen] = React.useState(false)
  const user = useSelector((state: RootState) => state.user)
  const [formData, setFormData] = React.useState<CreateRoleRequest>({
    name: "",
    description: "",
    permissions: [],
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handlePermissionChange = (perm: string) => {
    setFormData((prev) => {
      const hasPermission = prev.permissions?.includes(perm)
      return {
        ...prev,
        permissions: hasPermission
          ? prev.permissions?.filter((p) => p !== perm)
          : [...(prev.permissions ?? []), perm],
      }
    })
  }

  const handleSubmit = async () => {
    if (!formData.name.trim()) {
      toast.error("Please enter a role name")
      return
    }

    try {
      setLoading(true)

      await createRole(
        {
          name: formData.name.trim(),
          description: formData.description?.trim() ?? "",
          permissions: formData.permissions,
        },
        user.session?.token
      )

      toast.success("Role created successfully")
      setFormData({ name: "", description: "", permissions: [] })
      setOpen(false)
      onCreated()
    } catch (error: any) {
      toast.error(error?.message || "Failed to create role")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          + Create Role
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create a New Role</DialogTitle>
          <DialogDescription>
            Define the role name, description, and assign permissions.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 pt-4">
          <div className="space-y-2">
            <Label htmlFor="name">Role Name</Label>
            <Input
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g., editor"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="What is this role for?"
            />
          </div>

          <div className="space-y-2">
            <Label>Permissions</Label>
            <PermissionPicker
              selected={formData.permissions ?? []}
              onToggle={handlePermissionChange}
            />
          </div>

          <Button onClick={handleSubmit} disabled={loading} className="w-full">
            {loading ? "Creating..." : "Create Role"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function RowActions({
  role,
  onDeleted,
  onView,
}: {
  role: z.infer<typeof schema>
  onDeleted: () => void
  onView: () => void
}) {
  const user = useSelector((state: RootState) => state.user)
  const [confirmOpen, setConfirmOpen] = React.useState(false)
  const [deleting, setDeleting] = React.useState(false)

  const handleDelete = async () => {
    try {
      setDeleting(true)
      const { deleteRole } = await import("@/lib/api/roles")
      await deleteRole(role.id, user.session?.token)
      toast.success("Role deleted successfully")
      setConfirmOpen(false)
      onDeleted()
    } catch (err: any) {
      toast.error(err?.message || "Failed to delete role")
    } finally {
      setDeleting(false)
    }
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            className="data-[state=open]:bg-muted text-muted-foreground flex size-8"
            size="icon"
          >
            <IconDotsVertical />
            <span className="sr-only">Open menu</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-44">
          <DropdownMenuItem onClick={onView}>View / Edit</DropdownMenuItem>
          <DropdownMenuItem
            variant="destructive"
            disabled={role.isSystem}
            onClick={() => setConfirmOpen(true)}
          >
            {role.isSystem ? "Delete (locked)" : "Delete"}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Delete &ldquo;{role.name}&rdquo;?</DialogTitle>
            <DialogDescription>
              {role.userCount > 0
                ? `This role still has ${role.userCount} assigned user${role.userCount === 1 ? "" : "s"}. Deleting it will fail until they're moved to another role.`
                : "This can't be undone."}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmOpen(false)} disabled={deleting}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDelete} disabled={deleting}>
              {deleting ? "Deleting..." : "Delete role"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}

export function DataTable({
  data,
  onRefresh,
}: {
  data: z.infer<typeof schema>[]
  onRefresh: () => void
}) {
  const user = useSelector((state: RootState) => state.user)
  const [search, setSearch] = React.useState("")
  const [tab, setTab] = React.useState<"all" | "builtin" | "custom">("all")
  const [sorting, setSorting] = React.useState<SortingState>([])
  const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({})
  const [pagination, setPagination] = React.useState({ pageIndex: 0, pageSize: 10 })
  const [activeRole, setActiveRole] = React.useState<z.infer<typeof schema> | null>(null)
  const [sheetOpen, setSheetOpen] = React.useState(false)

  const builtinCount = React.useMemo(() => data.filter((r) => r.isSystem).length, [data])
  const customCount = data.length - builtinCount

  const filteredData = React.useMemo(() => {
    const q = search.trim().toLowerCase()
    return data
      .filter((role) => {
        if (tab === "builtin") return role.isSystem
        if (tab === "custom") return !role.isSystem
        return true
      })
      .filter(
        (role) =>
          !q ||
          role.name.toLowerCase().includes(q) ||
          role.description?.toLowerCase().includes(q) ||
          role.permissions.some((p) => p.toLowerCase().includes(q))
      )
  }, [data, search, tab])

  const openRole = (role: z.infer<typeof schema>) => {
    setActiveRole(role)
    setSheetOpen(true)
  }

  const columns: ColumnDef<z.infer<typeof schema>>[] = [
    {
      accessorKey: "name",
      header: "Role",
      cell: ({ row }) => (
        <button
          className="flex items-center gap-2 font-medium hover:underline text-left"
          onClick={() => openRole(row.original)}
        >
          {row.original.isSystem && (
            <IconShieldLock className="size-3.5 text-muted-foreground" />
          )}
          {row.original.name}
        </button>
      ),
      enableHiding: false,
    },
    {
      accessorKey: "description",
      header: "Description",
      cell: ({ row }) => (
        <p className="max-w-xs truncate text-sm text-muted-foreground">
          {row.original.description || "—"}
        </p>
      ),
    },
    {
      accessorKey: "permissions",
      header: "Permissions",
      cell: ({ row }) => (
        <div className="flex flex-wrap gap-1">
          {row.original.permissions.length > 0 ? (
            row.original.permissions.map((perm) => (
              <span
                key={perm}
                className="rounded bg-muted px-2 py-0.5 text-xs text-muted-foreground"
              >
                {perm}
              </span>
            ))
          ) : (
            <span className="text-muted-foreground text-xs">No permissions</span>
          )}
        </div>
      ),
    },
    {
      accessorKey: "userCount",
      header: "Assigned users",
      cell: ({ row }) => (
        <Badge
          variant="outline"
          className="cursor-pointer"
          onClick={() => openRole(row.original)}
        >
          {row.original.userCount}
        </Badge>
      ),
      sortingFn: "basic",
    },
    {
      id: "actions",
      cell: ({ row }) => (
        <RowActions
          role={row.original}
          onDeleted={onRefresh}
          onView={() => openRole(row.original)}
        />
      ),
    },
  ]

  const table = useReactTable({
    data: filteredData,
    columns,
    state: {
      sorting,
      columnVisibility,
      pagination,
    },
    getRowId: (row) => row.id.toString(),
    onSortingChange: setSorting,
    onColumnVisibilityChange: setColumnVisibility,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  })

  return (
    <div className="w-full flex-col justify-start gap-6">
      <div className="px-4 lg:px-6">
        <Tabs value={tab} onValueChange={(v) => setTab(v as typeof tab)}>
          <TabsList>
            <TabsTrigger value="all">All ({data.length})</TabsTrigger>
            <TabsTrigger value="builtin">Built-in ({builtinCount})</TabsTrigger>
            <TabsTrigger value="custom">Custom ({customCount})</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
      <div className="flex items-center justify-between gap-2 px-4 lg:px-6">
        <div className="relative w-full max-w-sm">
          <IconSearch className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
          <Input
            className="pl-8"
            placeholder="Search roles..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">
                <IconLayoutColumns />
                <span className="hidden lg:inline">Customize Columns</span>
                <span className="lg:hidden">Columns</span>
                <IconChevronDown />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              {table
                .getAllColumns()
                .filter((column) => column.getCanHide())
                .map((column) => (
                  <DropdownMenuCheckboxItem
                    key={column.id}
                    className="capitalize"
                    checked={column.getIsVisible()}
                    onCheckedChange={(value) => column.toggleVisibility(!!value)}
                  >
                    {column.id}
                  </DropdownMenuCheckboxItem>
                ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <CreateSection onCreated={onRefresh} />
        </div>
      </div>
      <div className="relative flex flex-col gap-4 overflow-auto px-4 lg:px-6">
        <div className="overflow-hidden rounded-lg border">
          <Table>
            <TableHeader className="bg-muted sticky top-0 z-10">
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => {
                    const canSort = header.column.getCanSort()
                    return (
                      <TableHead
                        key={header.id}
                        colSpan={header.colSpan}
                        className={canSort ? "cursor-pointer select-none" : undefined}
                        onClick={
                          canSort ? header.column.getToggleSortingHandler() : undefined
                        }
                      >
                        {header.isPlaceholder
                          ? null
                          : flexRender(header.column.columnDef.header, header.getContext())}
                        {canSort && header.column.getIsSorted() === "asc" && " ↑"}
                        {canSort && header.column.getIsSorted() === "desc" && " ↓"}
                      </TableHead>
                    )
                  })}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {table.getRowModel().rows?.length ? (
                table.getRowModel().rows.map((row) => (
                  <TableRow key={row.id}>
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id}>
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={columns.length} className="h-24 text-center">
                    No roles match your search.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
        <div className="flex items-center justify-end px-4">
          <div className="flex w-full items-center gap-8 lg:w-fit">
            <div className="hidden items-center gap-2 lg:flex">
              <Label htmlFor="rows-per-page" className="text-sm font-medium">
                Rows per page
              </Label>
              <Select
                value={`${table.getState().pagination.pageSize}`}
                onValueChange={(value) => {
                  table.setPageSize(Number(value))
                }}
              >
                <SelectTrigger size="sm" className="w-20" id="rows-per-page">
                  <SelectValue placeholder={table.getState().pagination.pageSize} />
                </SelectTrigger>
                <SelectContent side="top">
                  {[10, 20, 30, 40, 50].map((pageSize) => (
                    <SelectItem key={pageSize} value={`${pageSize}`}>
                      {pageSize}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex w-fit items-center justify-center text-sm font-medium">
              Page {table.getState().pagination.pageIndex + 1} of {Math.max(table.getPageCount(), 1)}
            </div>
            <div className="ml-auto flex items-center gap-2 lg:ml-0">
              <Button
                variant="outline"
                className="hidden h-8 w-8 p-0 lg:flex"
                size="icon"
                onClick={() => table.setPageIndex(0)}
                disabled={!table.getCanPreviousPage()}
              >
                <span className="sr-only">Go to first page</span>
                <IconChevronsLeft />
              </Button>
              <Button
                variant="outline"
                className="size-8"
                size="icon"
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage()}
              >
                <span className="sr-only">Go to previous page</span>
                <IconChevronLeft />
              </Button>
              <Button
                variant="outline"
                className="size-8"
                size="icon"
                onClick={() => table.nextPage()}
                disabled={!table.getCanNextPage()}
              >
                <span className="sr-only">Go to next page</span>
                <IconChevronRight />
              </Button>
              <Button
                variant="outline"
                className="hidden size-8 lg:flex"
                size="icon"
                onClick={() => table.setPageIndex(table.getPageCount() - 1)}
                disabled={!table.getCanNextPage()}
              >
                <span className="sr-only">Go to last page</span>
                <IconChevronsRight />
              </Button>
            </div>
          </div>
        </div>
      </div>

      <RoleDetailsSheet
        role={activeRole}
        roles={data}
        token={user.session?.token}
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        onChanged={onRefresh}
      />
    </div>
  )
}
