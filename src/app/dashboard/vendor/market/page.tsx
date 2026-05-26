"use client"

import { DashboardLayout } from "@/components/dashboard/dashboard-layout"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { 
  Search, 
  Filter, 
  Briefcase, 
  Clock, 
  Loader2,
  AlertCircle,
  TrendingUp,
  MapPin
} from "lucide-react"
import Link from "next/link"
import { useFirestore, useCollection, useMemoFirebase } from "@/firebase"
import { collection, query, where } from "firebase/firestore"
import { useMemo, useState } from "react"
import { Input } from "@/components/ui/input"

export default function VendorMarketPage() {
  const firestore = useFirestore()
  const [searchTerm, setSearchTerm] = useState("")

  const marketQuery = useMemoFirebase(() => {
    if (!firestore) return null
    return query(
      collection(firestore, "rfqs"), 
      where("status", "==", "OPEN")
    )
  }, [firestore])

  const { data: opportunities, isLoading, error } = useCollection(marketQuery)

  const filteredOpportunities = useMemo(() => {
    if (!opportunities) return []
    return opportunities.filter(opp => 
      opp.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      opp.description.toLowerCase().includes(searchTerm.toLowerCase())
    ).sort((a, b) => {
      const dateA = a.createdAt?.seconds ? a.createdAt.seconds * 1000 : new Date(a.createdAt).getTime()
      const dateB = b.createdAt?.seconds ? b.createdAt.seconds * 1000 : new Date(b.createdAt).getTime()
      return dateB - dateA
    })
  }, [opportunities, searchTerm])

  return (
    <DashboardLayout role="VENDOR">
      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">Opportunities Market</h1>
            <p className="text-slate-500 mt-1">Discover live procurement requests matching your capabilities.</p>
          </div>
        </div>

        {error && (
          <div className="p-4 bg-destructive/10 text-destructive rounded-2xl flex items-center gap-3">
            <AlertCircle className="h-5 w-5" />
            <p className="text-sm font-medium">Error loading market data: {error.message}</p>
          </div>
        )}

        <div className="grid md:grid-cols-4 gap-6">
          <Card className="md:col-span-1 border-none shadow-sm rounded-2xl h-fit sticky top-24">
            <CardHeader>
              <CardTitle className="text-lg font-bold">Filters</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Search</label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <Input 
                    placeholder="Keywords..." 
                    className="pl-9 rounded-xl border-slate-200"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Categories</label>
                <div className="space-y-2">
                  {['IT Services', 'Logistics', 'Marketing', 'Supplies'].map(cat => (
                    <div key={cat} className="flex items-center gap-2">
                      <input type="checkbox" className="rounded border-slate-300 text-primary focus:ring-primary" />
                      <span className="text-sm text-slate-600">{cat}</span>
                    </div>
                  ))}
                </div>
              </div>

              <Button className="w-full rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold">
                Apply Filters
              </Button>
            </CardContent>
          </Card>

          <div className="md:col-span-3 space-y-4">
            {isLoading ? (
              <div className="flex justify-center py-20">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
              </div>
            ) : filteredOpportunities.length > 0 ? (
              filteredOpportunities.map((opp) => (
                <Card key={opp.id} className="border-none shadow-sm rounded-2xl overflow-hidden group hover:shadow-md transition-all border border-transparent hover:border-primary/20">
                  <CardContent className="p-6">
                    <div className="flex flex-col md:flex-row justify-between gap-6">
                      <div className="space-y-3 flex-1">
                        <div className="flex items-center gap-2">
                          <Badge variant="secondary" className="bg-primary/5 text-primary border-none rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                            {opp.categoryId?.replace('-', ' ') || 'General'}
                          </Badge>
                          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{opp.id.substring(0, 8)}</span>
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 group-hover:text-primary transition-colors">{opp.title}</h3>
                        <p className="text-slate-500 text-sm line-clamp-2 leading-relaxed">
                          {opp.description}
                        </p>
                        <div className="flex flex-wrap items-center gap-4 pt-2">
                          <div className="flex items-center gap-1.5 text-sm text-slate-500 font-medium">
                            <Clock className="h-4 w-4 text-emerald-500" />
                            Due: {opp.dueDate ? new Date(opp.dueDate).toLocaleDateString() : 'TBD'}
                          </div>
                          <div className="flex items-center gap-1.5 text-sm text-slate-500 font-medium">
                            <MapPin className="h-4 w-4 text-blue-500" />
                            Remote / Global
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-row md:flex-col items-center md:items-end justify-between md:justify-center gap-4 shrink-0 border-t md:border-t-0 md:border-l pt-4 md:pt-0 md:pl-6 border-slate-100">
                        <div className="text-right hidden md:block">
                          <p className="text-xs font-bold text-slate-400 uppercase mb-1">Status</p>
                          <Badge className="bg-emerald-50 text-emerald-600 border-none rounded-md font-bold">ACCEPTING BIDS</Badge>
                        </div>
                        <Link href={`/dashboard/vendor/quote/${opp.id}`}>
                          <Button className="bg-primary hover:bg-primary/90 text-white rounded-xl font-bold h-11 px-6 shadow-lg shadow-primary/10">
                            Submit Quote
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <div className="text-center py-20 bg-white rounded-3xl shadow-sm border border-slate-100">
                <Briefcase className="h-16 w-16 text-slate-200 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-slate-900">No matching opportunities</h3>
                <p className="text-slate-500 mt-2 max-w-xs mx-auto">
                  There are currently no open RFQs matching your search. Try adjusting your filters.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
