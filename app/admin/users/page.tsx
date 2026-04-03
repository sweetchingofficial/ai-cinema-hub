'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge' // will create if needed
import { toast } from 'sonner'

interface User {
  id: string
  email: string
  name: string | null
  role: 'ADMIN' | 'CREATOR' | 'VIEWER'
  banned: boolean
  createdAt: string
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/admin/users')
      .then(res => res.json())
      .then(data => {
        setUsers(data.users)
        setLoading(false)
      })
  }, [])

  const toggleBan = async (userId: string, currentlyBanned: boolean) => {
    const res = await fetch('/api/admin/users', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, banned: !currentlyBanned })
    })
    if (res.ok) {
      setUsers(users.map(u => u.id === userId ? { ...u, banned: !currentlyBanned } : u))
      toast.success('User updated')
    } else {
      toast.error('Failed to update user')
    }
  }

  const changeRole = async (userId: string, newRole: string) => {
    const res = await fetch('/api/admin/users', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, role: newRole })
    })
    if (res.ok) {
      setUsers(users.map(u => u.id === userId ? { ...u, role: newRole as any } : u))
      toast.success('Role updated')
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Manage Users</h1>

      {loading ? (
        <p className="text-gray-400">Loading users...</p>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>All Users ({users.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-dark-border">
                    <th className="text-left p-2">Name</th>
                    <th className="text-left p-2">Email</th>
                    <th className="text-left p-2">Role</th>
                    <th className="text-left p-2">Status</th>
                    <th className="text-left p-2">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(user => (
                    <tr key={user.id} className="border-b border-dark-border hover:bg-dark-surface">
                      <td className="p-2">{user.name || '-'}</td>
                      <td className="p-2">{user.email}</td>
                      <td className="p-2">
                        <select
                          value={user.role}
                          onChange={(e) => changeRole(user.id, e.target.value)}
                          className="bg-dark-surface border border-dark-border rounded px-2 py-1"
                        >
                          <option value="VIEWER">Viewer</option>
                          <option value="CREATOR">Creator</option>
                          <option value="ADMIN">Admin</option>
                        </select>
                      </td>
                      <td className="p-2">
                        {user.banned ? (
                          <Badge variant="destructive">Banned</Badge>
                        ) : (
                          <Badge variant="default" className="bg-green-600">Active</Badge>
                        )}
                      </td>
                      <td className="p-2">
                        <Button
                          size="sm"
                          variant={user.banned ? "default" : "destructive"}
                          onClick={() => toggleBan(user.id, user.banned)}
                        >
                          {user.banned ? 'Unban' : 'Ban'}
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
