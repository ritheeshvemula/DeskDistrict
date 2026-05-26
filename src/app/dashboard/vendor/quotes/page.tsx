"use client"

import { DashboardLayout } from "@/components/dashboard/dashboard-layout"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { 
  Package, 
  Clock, 
  ArrowUpRight, 
  Loader2, 
  AlertCircle,
  FileCheck,
  Search,
  DollarSign,
  ExternalLink
} from "lucide-react"
import Link from "next/link"
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase"
import { collection, query, where } from "firebase/firestore"
import { useMemo, useState } from "react"
import { Input } from "@/components/ui/input"

export default function MyQuotesPage() {
  const { user } = useUser()
  const firestore = useFirestore()
  const [searchTerm, setSearchTerm] = useState("")

  // Using a top-level collection now to avoid the need for composite indices
  const quotesQuery = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null
    return query(
      collection(firestore, "quotes"), 
      where("vendorId", "==", user.uid)
    )
  }, [firestore, user?.uid])

  const { data: quotes, isLoading, error } = useCollection(quotesQuery)

  const filteredQuotes = useMemo(() => {
    if (!quotes) return []
    return [...quotes]
      .filter(q => 
        q.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        q.details?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        q.rfqId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (q.rfqTitle || "").toLowerCase().includes(searchTerm.toLowerCase())
      )
      .sort((a, b) => {
        const dateA = a.createdAt?.seconds ? a.createdAt.seconds * 1000 : new Date(a.createdAt || 0).getTime()
        const dateB = b.createdAt?.seconds ? b.createdAt.seconds * 1000 : new Date(b.createdAt || 0).getTime()
        return dateB - dateA
      })
  }, [quotes, searchTerm])

  return (
    <DashboardLayout role="VENDOR">
      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">My Submissions</h1>
            <p className="text-slate-500 mt-1">Track and manage your submitted proposals across the market.</p>
          </div>
        </div>

        {error && (
          <div className="p-6 bg-destructive/10 text-destructive rounded-2xl border border-destructive/20 flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <AlertCircle className="h-6 w-6" />
              <h3 className="font-bold">Error loading submissions</h3>
            </div>
            <p className="text-sm opacity-90 leading-relaxed">
              {error.message}
            </p>
          </div>
        )}

        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input 
            placeholder="Search by ID, RFQ, or details..." 
            className="pl-9 h-11 rounded-xl border-slate-200 bg-white"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <Card className="border-none shadow-sm rounded-2xl overflow-hidden">
          <CardContent className="p-0">
            {isLoading ? (
              <div className="flex justify-center py-20">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
              </div>
            ) : filteredQuotes.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b bg-slate-50/50 text-left">
                      <th className="px-6 py-4 font-bold text-slate-500 text-xs uppercase tracking-widest">RFQ & Reference</th>
                      <th className="px-6 py-4 font-bold text-slate-500 text-xs uppercase tracking-widest">Quote Amount</th>
                      <th className="px-6 py-4 font-bold text-slate-500 text-xs uppercase tracking-widest">Date</th>
                      <th className="px-6 py-4 font-bold text-slate-500 text-xs uppercase tracking-widest">Status</th>
                      <th className="px-6 py-4 font-bold text-slate-500 text-xs uppercase tracking-widest text-right">View Market</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {filteredQuotes.map((quote) => (
                      <tr key={quote.id} className="group hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-5">
                          <div className="space-y-1">
                            <p className="font-bold text-slate-900">
                              {quote.rfqTitle || `RFQ: ${quote.rfqId?.substring(0, 8).toUpperCase()}`}
                            </p>
                            <p className="text-xs text-slate-400 font-medium uppercase tracking-tighter">ID: {quote.id.substring(0, 12)}</p>
                          </div>
                        </td>
                        <td className="px-6 py-5">
                          <p className="font-bold text-slate-900">
                            {quote.currency === 'INR' ? '₹' : (quote.currency || '₹')} {(quote.price || 0).toLocaleString()}
                          </p>
                        </td>
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-1.5 text-sm text-slate-500">
                            <Clock className="h-3.5 w-3.5" />
                            {quote.createdAt?.seconds 
                              ? new Date(quote.createdAt.seconds * 1000).toLocaleDateString() 
                              : 'Just now'}
                          </div>
                        </td>
                        <td className="px-6 py-5">
                          <Badge className="bg-blue-50 text-blue-600 border-none rounded-md px-2 py-0.5 text-[10px] font-bold uppercase">
                            {quote.status || 'SUBMITTED'}
                          </Badge>
                        </td>
                        <td className="px-6 py-5 text-right">
                          <Link href={`/dashboard/vendor/quote/${quote.rfqId}`}>
                            <Button variant="ghost" size="icon" className="rounded-full hover:bg-primary hover:text-white transition-all">
                              <ExternalLink className="h-4 w-4" />
                            </Button>
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-24">
                <Package className="h-16 w-16 text-slate-200 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-slate-900">No quotes submitted yet</h3>
                <p className="text-slate-500 mt-2">Explore the market to find RFQs and start bidding.</p>
                <Link href="/dashboard/vendor/market" className="mt-6 inline-block">
                  <Button className="rounded-xl font-bold bg-primary hover:bg-primary/90">Go to Market</Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}
