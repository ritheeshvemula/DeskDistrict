
"use client"

import { DashboardLayout } from "@/components/dashboard/dashboard-layout"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { 
  Store, 
  Search, 
  FileCheck, 
  Clock, 
  BarChart4,
  CheckCircle,
  Loader2,
  Briefcase,
  AlertCircle,
  Package,
  ArrowUpRight
} from "lucide-react"
import Link from "next/link"
import { useUser, useFirestore, useCollection, useMemoFirebase, useDoc } from "@/firebase"
import { collection, query, where, limit, doc } from "firebase/firestore"
import { useMemo } from "react"

export default function VendorDashboard() {
  const { user } = useUser()
  const firestore = useFirestore()

  const userDocRef = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null
    return doc(firestore, "users", user.uid)
  }, [firestore, user?.uid])

  const { data: profile } = useDoc(userDocRef)

  // Opportunities
  const opportunitiesQuery = useMemoFirebase(() => {
    if (!firestore) return null
    return query(
      collection(firestore, "rfqs"), 
      where("status", "==", "OPEN"),
      limit(10)
    )
  }, [firestore])

  const { data: rawOpportunities, isLoading: isOppLoading } = useCollection(opportunitiesQuery)

  // Quotes (Submissions)
  const quotesQuery = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null
    return query(
      collection(firestore, "quotes"),
      where("vendorId", "==", user.uid),
      limit(5)
    )
  }, [firestore, user?.uid])

  const { data: recentQuotes, isLoading: isQuotesLoading } = useCollection(quotesQuery)

  const sortedOpportunities = useMemo(() => {
    if (!rawOpportunities) return []
    return [...rawOpportunities].sort((a, b) => {
      const dateA = a.createdAt?.seconds ? a.createdAt.seconds * 1000 : new Date(a.createdAt || 0).getTime()
      const dateB = b.createdAt?.seconds ? b.createdAt.seconds * 1000 : new Date(b.createdAt || 0).getTime()
      return dateB - dateA
    }).slice(0, 5)
  }, [rawOpportunities])

  const stats = [
    { label: "Active Quotes", value: recentQuotes?.length.toString() || "0", icon: Store, change: "Live" },
    { label: "Success Rate", value: "0%", icon: BarChart4, change: "Calculated" },
    { label: "Compliance Status", value: "Verified", icon: FileCheck, color: "text-emerald-600" },
    { label: "Market Reach", value: "Top 10%", icon: CheckCircle, change: "New Vendor" },
  ]

  return (
    <DashboardLayout role="VENDOR">
      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              Welcome back, {profile?.name || 'Partner'}
            </h1>
            <p className="text-slate-500 mt-1">Bid on relevant RFQs and grow your enterprise reach.</p>
          </div>
          <Link href="/dashboard/vendor/market">
            <Button className="bg-primary hover:bg-primary/90 text-white rounded-xl h-11 px-6 shadow-lg shadow-primary/20 font-bold transition-all hover:scale-105">
              <Search className="mr-2 h-5 w-5" />
              Explore Market
            </Button>
          </Link>
        </div>

        {/* Compliance Alert */}
        <div className="bg-emerald-50 border border-emerald-100 p-5 rounded-2xl flex items-center gap-4">
          <div className="h-12 w-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
            <CheckCircle className="h-7 w-7" />
          </div>
          <div className="flex-1">
            <h4 className="font-bold text-emerald-900">Compliance Fully Verified</h4>
            <p className="text-sm text-emerald-700">Your enterprise profile is live. You are eligible for high-value contract awards.</p>
          </div>
          <Link href="/dashboard/vendor/compliance">
            <Button size="sm" variant="outline" className="bg-white border-emerald-200 text-emerald-700 hover:bg-emerald-50 rounded-xl font-bold">Update Profile</Button>
          </Link>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, i) => (
            <Card key={i} className="border-none shadow-sm rounded-2xl group hover:shadow-md transition-all">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                    <stat.icon className="h-5 w-5" />
                  </div>
                  {stat.change && (
                    <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full uppercase tracking-tighter">{stat.change}</span>
                  )}
                </div>
                <h3 className="text-sm font-medium text-slate-500">{stat.label}</h3>
                <p className={`text-2xl font-extrabold mt-1 ${stat.color || 'text-slate-900'}`}>{stat.value}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <Card className="lg:col-span-2 border-none shadow-sm rounded-2xl overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-6">
              <div>
                <CardTitle className="text-xl font-bold text-slate-900">New Opportunities</CardTitle>
                <CardDescription>RFQs matching your business categories.</CardDescription>
              </div>
              <Link href="/dashboard/vendor/market">
                <Button variant="ghost" className="text-primary font-bold text-sm hover:bg-primary/5">See All</Button>
              </Link>
            </CardHeader>
            <CardContent>
              {isOppLoading ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : sortedOpportunities && sortedOpportunities.length > 0 ? (
                <div className="space-y-4">
                  {sortedOpportunities.map((opp) => (
                    <div key={opp.id} className="p-5 rounded-2xl border border-slate-100 hover:border-primary/20 hover:bg-primary/[0.02] transition-all group relative">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <Badge className="bg-slate-100 text-slate-600 font-bold rounded-md border-none text-[10px] uppercase tracking-wider">{opp.categoryId || 'General'}</Badge>
                            <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">{opp.id.substring(0, 8)}</span>
                          </div>
                          <h4 className="font-bold text-lg text-slate-900">{opp.title}</h4>
                          <div className="flex flex-wrap items-center gap-4 text-sm text-slate-500">
                            <span className="flex items-center gap-1.5 font-bold">
                              <Clock className="h-4 w-4 text-emerald-500" /> Due: {opp.dueDate ? new Date(opp.dueDate).toLocaleDateString() : 'N/A'}
                            </span>
                          </div>
                        </div>
                        <Link href={`/dashboard/vendor/quote/${opp.id}`}>
                          <Button className="bg-primary hover:bg-primary/90 text-white rounded-xl font-bold shadow-md shadow-primary/10">Submit Quote</Button>
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
                  <Search className="h-12 w-12 text-slate-300 mx-auto mb-4" />
                  <p className="text-slate-500 font-medium">No open RFQs available.</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm rounded-2xl overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-6">
              <div>
                <CardTitle className="text-xl font-bold text-slate-900">Recent Quotes</CardTitle>
                <CardDescription>Status of your latest bids.</CardDescription>
              </div>
              <Link href="/dashboard/vendor/quotes">
                <Button variant="ghost" size="icon" className="rounded-full hover:bg-slate-100">
                  <ArrowUpRight className="h-5 w-5 text-slate-400" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              {isQuotesLoading ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : recentQuotes && recentQuotes.length > 0 ? (
                <div className="space-y-6">
                  {recentQuotes.map((quote) => (
                    <div key={quote.id} className="flex gap-4 group">
                      <div className="h-10 w-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                        <Package className="h-5 w-5" />
                      </div>
                      <div className="flex-1 space-y-1 overflow-hidden">
                        <p className="text-sm font-bold text-slate-900 truncate">{quote.rfqTitle || `RFQ: ${quote.rfqId?.substring(0, 8).toUpperCase()}`}</p>
                        <div className="flex items-center justify-between">
                          <p className="text-xs font-black text-primary">₹{(quote.price || 0).toLocaleString()}</p>
                          <Badge variant="secondary" className="text-[9px] font-bold uppercase rounded-md px-1.5 py-0 border-none bg-slate-100 text-slate-600">
                            {quote.status || 'SUBMITTED'}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  ))}
                  <Link href="/dashboard/vendor/quotes" className="block mt-4">
                    <Button variant="outline" className="w-full rounded-xl text-xs font-bold border-slate-200 py-6">View All Submissions</Button>
                  </Link>
                </div>
              ) : (
                <div className="text-center py-12">
                  <Package className="h-12 w-12 text-slate-200 mx-auto mb-4" />
                  <p className="text-xs text-slate-500 italic">No active quotes found.</p>
                </div>
              )}
              
              <div className="mt-8 p-4 rounded-xl bg-blue-50/50 border border-blue-100">
                <p className="text-[10px] font-bold text-blue-700 uppercase mb-2 tracking-widest">Vendor Strategy</p>
                <p className="text-xs text-blue-800 leading-relaxed font-medium">Early bidders are 40% more likely to be shortlisted for final technical evaluations.</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  )
}
