"use client"

import * as React from "react"
import toast from "react-hot-toast"
import { useSelector } from "react-redux"
import { IconX } from "@tabler/icons-react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { BookOwner, getBookOwners, setBookOwners } from "@/lib/api/book"
import { getUsers } from "@/lib/api/user"
import { RootState } from "@/app/store/store"

const nameOf = (u: BookOwner) => [u.firstName, u.lastName].filter(Boolean).join(" ") || u.username || "Unnamed"
const contactOf = (u: BookOwner) => [u.email, u.phone].filter(Boolean).join(" · ")

// Search people and attach them as owners of a book or audio book. Each add/remove is saved
// immediately, independently of the edit form's Save button.
export function OwnerPicker({ bookId }: { bookId: string }) {
    const token = useSelector((state: RootState) => state.user.session?.token) ?? ""
    const [owners, setOwners] = React.useState<BookOwner[] | null>(null)
    const [error, setError] = React.useState("")
    const [query, setQuery] = React.useState("")
    const [results, setResults] = React.useState<BookOwner[] | null>(null)
    const [saving, setSaving] = React.useState(false)

    React.useEffect(() => {
        getBookOwners(bookId, token).then(setOwners).catch((e) => setError(e.message))
    }, [bookId, token])

    React.useEffect(() => {
        const search = query.trim()
        setResults(null)
        if (search.length < 2) return
        let stale = false
        const timer = setTimeout(() => {
            getUsers({ page: 1, limit: 8, search }, token)
                .then((res) => !stale && setResults(res.data.users))
                .catch((e) => !stale && toast.error(e.message))
        }, 300)
        return () => {
            stale = true
            clearTimeout(timer)
        }
    }, [query, token])

    const save = async (ids: string[], message: string) => {
        setSaving(true)
        try {
            setOwners(await setBookOwners(bookId, ids, token))
            toast.success(message)
            setQuery("")
        } catch (e) {
            toast.error((e as Error).message)
        } finally {
            setSaving(false)
        }
    }

    const ownerIds = owners?.map((o) => o._id) ?? []
    const candidates = results?.filter((u) => !ownerIds.includes(u._id))

    return (
        <div className="space-y-2 border-t pt-4">
            <Label htmlFor={`owner-search-${bookId}`}>Owners (can see this book&apos;s sales)</Label>
            <p className="text-muted-foreground text-xs">Adding or removing an owner saves immediately.</p>
            {error ? (
                <p className="text-sm text-red-600">{error}</p>
            ) : !owners ? (
                <p className="text-muted-foreground text-sm">Loading owners…</p>
            ) : (
                <>
                    {owners.length === 0 && <p className="text-muted-foreground text-sm">No owners yet.</p>}
                    {owners.map((owner) => (
                        <div key={owner._id} className="flex items-center justify-between gap-2 rounded-md border px-3 py-2">
                            <div className="min-w-0 text-sm">
                                <p className="truncate font-medium">{nameOf(owner)}</p>
                                <p className="text-muted-foreground truncate">{contactOf(owner)}</p>
                            </div>
                            <button
                                type="button"
                                aria-label={`Remove ${nameOf(owner)}`}
                                disabled={saving}
                                onClick={() => save(ownerIds.filter((id) => id !== owner._id), "Owner removed")}
                            >
                                <IconX className="size-4" />
                            </button>
                        </div>
                    ))}
                    <Input
                        id={`owner-search-${bookId}`}
                        placeholder="Search people by name, email or phone"
                        autoComplete="off"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                    />
                    {candidates && (
                        <div className="max-h-48 overflow-y-auto rounded-md border">
                            {candidates.length === 0 && <p className="text-muted-foreground px-3 py-2 text-sm">No matching people.</p>}
                            {candidates.map((user) => (
                                <button
                                    type="button"
                                    key={user._id}
                                    disabled={saving}
                                    onClick={() => save([...ownerIds, user._id], `${nameOf(user)} added as owner`)}
                                    className="hover:bg-muted block w-full px-3 py-2 text-left text-sm"
                                >
                                    <span className="font-medium">{nameOf(user)}</span>
                                    <span className="text-muted-foreground block truncate">{contactOf(user)}</span>
                                </button>
                            ))}
                        </div>
                    )}
                </>
            )}
        </div>
    )
}
