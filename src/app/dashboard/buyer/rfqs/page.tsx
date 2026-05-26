"use client"

import { DashboardLayout } from "@/components/dashboard/dashboard-layout"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { 
  PlusCircle, 
  FileText, 
  Clock, 
  ArrowUpRight,
  Loader2,
  AlertCircle,
  Search,
  Filter
} from "lucide-react"
import Link from "next/link"
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase"
import { collection, query, where } from "firebase/firestore"
import { formatDistanceToNow } from "date-fns"
import { useMemo, useState } from "react"
import { Input } from "@/components/ui/input"

export default function MyRFQsPage() {
  const { user } = useUser()
  const firestore = useFirestore()
  const [searchTerm, setSearchTerm] = useState("")

  const rfqsQuery = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null
    return query(
      collection(firestore, "rfqs"), 
      where("buyerId", "==", user.uid)
    )
  }, [firestore, user?.uid])

  const { data: rawRFQs, isLoading, error } = useCollection(rfqsQuery)

  const filteredAndSortedRFQs = useMemo(() => {
    if (!rawRFQs) return []
    return [...rawRFQs]
      .filter(rfq => 
        rfq.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        rfq.id.toLowerCase().includes(searchTerm.toLowerCase())
      )
      .sort((a, b) => {
        const dateA = a.createdAt?.seconds ? a.createdAt.seconds * 1000 : new Date(a.createdAt).getTime()
        const dateB = b.createdAt?.seconds ? b.createdAt.seconds * 1000 : new Date(b.createdAt).getTime()
        return dateB - dateA
      })
  }, [rawRFQs, searchTerm])

  const formatTimestamp = (ts: any) => {
    if (!ts) return "Recently"
    try {
      const date = ts.seconds ? new Date(ts.seconds * 1000) : new Date(ts)
      return formatDistanceToNow(date) + ' ago'
    } catch (e) {
      return "Recently"
    }
  }

  return (
    <DashboardLayout role="BUYER">
      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">My RFQs</h1>
            <p className="text-slate-500 mt-1">Manage and track all your procurement requests.</p>
          </div>
          <Link href="/dashboard/buyer/create">
            <Button className="bg-primary hover:bg-primary/90 text-white rounded-xl h-11 px-6 shadow-lg shadow-primary/20 font-semibold">
              <PlusCircle className="mr-2 h-5 w-5" />
              New RFQ
            </Button>
          </Link>
        </div>

        {error && (
          <div className="p-4 bg-destructive/10 text-destructive rounded-2xl flex items-center gap-3">
            <AlertCircle className="h-5 w-5" />
            <p className="text-sm font-medium">Error loading requests: {error.message}</p>
          </div>
        )}

        <Card className="border-none shadow-sm rounded-2xl">
          <CardHeader className="pb-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input 
                  placeholder="Search by title or ID..." 
                  className="pl-10 h-11 rounded-xl border-slate-200 focus:ring-primary/20"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" className="rounded-xl border-slate-200 text-slate-600 h-11">
                  <Filter className="mr-2 h-4 w-4" />
                  Filter
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex justify-center py-20">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
              </div>
            ) : filteredAndSortedRFQs.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-slate-100 text-left">
                      <th className="pb-4 font-bold text-slate-500 text-sm">RFQ Details</th>
                      <th className="pb-4 font-bold text-slate-500 text-sm">Category</th>
                      <th className="pb-4 font-bold text-slate-500 text-sm">Due Date</th>
                      <th className="pb-4 font-bold text-slate-500 text-sm">Status</th>
                      <th className="pb-4 font-bold text-slate-500 text-sm text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {filteredAndSortedRFQs.map((rfq) => (
                      <tr key={rfq.id} className="group hover:bg-slate-50/50 transition-colors">
                        <td className="py-5">
                          <div className="space-y-1">
                            <h4 className="font-bold text-slate-900 group-hover:text-primary transition-colors">
                              {rfq.title}
                            </h4>
                            <div className="flex items-center gap-2 text-xs text-slate-400">
                              <span className="font-bold uppercase tracking-wider">{rfq.id.substring(0, 8)}</span>
                              <span>•</span>
                              <span className="flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {formatTimestamp(rfq.createdAt)}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="py-5">
                          <Badge variant="secondary" className="bg-slate-100 text-slate-600 border-none rounded-md uppercase text-[10px] font-bold tracking-wider px-2">
                            {rfq.categoryId || 'General'}
                          </Badge>
                        </td>
                        <td className="py-5">
                          <p className="text-sm font-medium text-slate-600">
                            {rfq.dueDate ? new Date(rfq.dueDate).toLocaleDateString() : 'N/A'}
                          </p>
                        </td>
                        <td className="py-5">
                          <Badge variant={rfq.status === 'OPEN' ? 'secondary' : 'outline'} className={cn(
                            "rounded-md border-none px-2.5 py-0.5 text-[11px] font-bold uppercase",
                            rfq.status === 'OPEN' ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-500"
                          )}>
                            {(rfq.status || 'OPEN').replace('_', ' ')}
                          </Badge>
                        </td>
                        <td className="py-5 text-right">
                          <Link href={`/dashboard/buyer/rfq/${rfq.id}`}>
                            <Button variant="ghost" size="icon" className="rounded-full hover:bg-primary hover:text-white transition-all">
                              <ArrowUpRight className="h-4 w-4" />
                            </Button>
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-20">
                <div className="h-16 w-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                  <FileText className="h-8 w-8 text-slate-300" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">No requests found</h3>
                <p className="text-slate-500 max-w-xs mx-auto mt-2">
                  {searchTerm ? "Try adjusting your search terms." : "You haven't created any RFQs yet."}
                </p>
                {!searchTerm && (
                  <Link href="/dashboard/buyer/create" className="mt-6 inline-block">
                    <Button variant="outline" className="rounded-xl">Create your first RFQ</Button>
                  </Link>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
