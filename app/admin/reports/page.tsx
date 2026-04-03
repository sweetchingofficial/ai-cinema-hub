'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'

interface Report {
  id: string
  reason: string
  details: string | null
  status: 'PENDING' | 'REVIEWED' | 'RESOLVED' | 'DISMISSED'
  createdAt: string
  reporter: { email: string; name: string | null }
  reported: { title: string; slug: string }
}

export default function AdminReportsPage() {
  const [reports, setReports] = useState<Report[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/admin/reports')
      .then(res => res.json())
      .then(data => {
        setReports(data.reports)
        setLoading(false)
      })
  }, [])

  const updateStatus = async (reportId: string, status: string) => {
    const res = await fetch('/api/admin/reports', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reportId, status })
    })
    if (res.ok) {
      setReports(reports.map(r => r.id === reportId ? { ...r, status: status as any } : r))
      toast.success('Report updated')
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Content Reports</h1>

      {loading ? (
        <p className="text-gray-400">Loading reports...</p>
      ) : reports.length === 0 ? (
        <Card>
          <CardContent className="p-6 text-center text-gray-400">
            No reports to review.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {reports.map(report => (
            <Card key={report.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">{report.reported.title}</CardTitle>
                  <Badge variant={
                    report.status === 'PENDING' ? 'destructive' :
                    report.status === 'RESOLVED' ? 'default' : 'secondary'
                  }>
                    {report.status}
                  </Badge>
                </div>
                <p className="text-sm text-gray-400">
                  Reported by {report.reporter.name || report.reporter.email} • {new Date(report.createdAt).toLocaleDateString()}
                </p>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div><strong>Reason:</strong> {report.reason}</div>
                  {report.details && <div><strong>Details:</strong> {report.details}</div>}
                  <div className="flex gap-2 pt-2">
                    {report.status === 'PENDING' && (
                      <>
                        <Button size="sm" onClick={() => updateStatus(report.id, 'REVIEWED')}>
                          Mark Reviewed
                        </Button>
                        <Button size="sm" variant="destructive" onClick={() => updateStatus(report.id, 'DISMISSED')}>
                          Dismiss
                        </Button>
                        <Button size="sm" onClick={() => updateStatus(report.id, 'RESOLVED')}>
                          Resolve
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
