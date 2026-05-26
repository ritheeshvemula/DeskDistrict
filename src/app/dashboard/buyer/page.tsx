"use client"

import { DashboardLayout } from "@/components/dashboard/dashboard-layout"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { 
  PlusCircle, 
  ArrowUpRight, 
  FileText, 
  Clock, 
  Users, 
  TrendingUp,
  Activity,
  Loader2,
  AlertCircle,
  CheckCircle2,
  MessageSquare
} from "lucide-react"
import Link from "next/link"
import { useUser, useFirestore, useCollection, useMemoFirebase, useDoc } from "@/firebase"
import { collection, query, where, limit, doc } from "firebase/firestore"
import { formatDistanceToNow } from "date-fns"
import { useMemo, useState } from "react"

export default function BuyerDashboard() {
  const { user } = useUser()
  const firestore = useFirestore()
  const [clearedAt, setClearedAt] = useState<number | null>(null)

  const userDocRef = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null
    return doc(firestore, "users", user.uid)
  }, [firestore, user?.uid])

  const { data: profile } = useDoc(userDocRef)

  // RFQs Query
  const rfqsQuery = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null
    return query(
      collection(firestore, "rfqs"), 
      where("buyerId", "==", user.uid),
      limit(20)
    )
  }, [firestore, user?.uid])

  const { data: rawRFQs, isLoading: isRFQsLoading, error: rfqsError } = useCollection(rfqsQuery)

  // Quotes Query for Notifications
  const quotesQuery = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null
    return query(
      collection(firestore, "quotes"),
      where("buyerId", "==", user.uid),
      limit(20)
    )
  }, [firestore, user?.uid])

  const { data: rawQuotes } = useCollection(quotesQuery)

  const sortedRFQs = useMemo(() => {
    if (!rawRFQs) return []
    return [...rawRFQs].sort((a, b) => {
      const dateA = a.createdAt?.seconds ? a.createdAt.seconds * 1000 : new Date(a.createdAt).getTime()
      const dateB = b.createdAt?.seconds ? b.createdAt.seconds * 1000 : new Date(b.createdAt).getTime()
      return dateB - dateA
    }).slice(0, 5)
  }, [rawRFQs])

  // Generate dynamic notifications
  const notifications = useMemo(() => {
    const events: any[] = []

    if (rawQuotes) {
      rawQuotes.forEach(quote => {
        events.push({
          id: `quote-${quote.id}`,
          type: 'quote',
          title: 'New Quote Received',
          description: `Vendor ${quote.vendorId.substring(0, 6)} submitted a bid for "${quote.rfqTitle || 'RFQ'}"`,
          time: quote.createdAt,
          icon: MessageSquare,
          color: 'text-blue-500',
          href: `/dashboard/buyer/quote/${quote.id}`
        })

        if (quote.status === 'AWARDED') {
          events.push({
            id: `award-${quote.id}`,
            type: 'award',
            title: 'Contract Awarded',
            description: `You officially awarded the contract to Vendor ${quote.vendorId.substring(0, 6)}`,
            time: quote.awardedAt || quote.updatedAt,
            icon: CheckCircle2,
            color: 'text-emerald-500',
            href: `/dashboard/buyer/quote/${quote.id}`
          })
        }
      })
    }

    if (rawRFQs) {
      rawRFQs.forEach(rfq => {
        events.push({
          id: `rfq-${rfq.id}`,
          type: 'rfq',
          title: 'RFQ Published',
          description: `Your request "${rfq.title}" is now live in the market.`,
          time: rfq.createdAt,
          icon: FileText,
          color: 'text-primary',
          href: `/dashboard/buyer/rfq/${rfq.id}`
        })
      })
    }

    return events
      .sort((a, b) => {
        const timeA = a.time?.seconds ? a.time.seconds * 1000 : new Date(a.time || 0).getTime()
        const timeB = b.time?.seconds ? b.time.seconds * 1000 : new Date(b.time || 0).getTime()
        return timeB - timeA
      })
      .filter(n => !clearedAt || (n.time?.seconds ? n.time.seconds * 1000 : new Date(n.time || 0).getTime()) > clearedAt)
      .slice(0, 6)
  }, [rawQuotes, rawRFQs, clearedAt])

  const activeRFQsCount = rawRFQs?.filter(rfq => rfq.status === 'OPEN').length || 0

  const stats = [
    { label: "Active RFQs", value: activeRFQsCount.toString(), icon: FileText, change: "Live" },
    { label: "Total Requests", value: rawRFQs?.length.toString() || "0", icon: Activity, change: "All time" },
    { label: "Verified Vendors", value: "156", icon: Users, change: "Global" },
    { label: "Monthly Spend", value: "₹0.00", icon: TrendingUp, change: "INR" },
  ]

  const formatTimestamp = (ts: any) => {
    if (!ts) return "Recently"
    try {
      const date = ts.seconds ? new Date(ts.seconds * 1000) : new Date(ts)
      return formatDistanceToNow(date) + ' ago'
    } catch (e) {
      return "Recently"
    }
  }

  const handleClearNotifications = () => {
    setClearedAt(Date.now())
  }

  return (
    <DashboardLayout role="BUYER">
      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              Welcome back, {profile?.name || 'Buyer'}
            </h1>
            <p className="text-slate-500 mt-1">Manage your workspace procurement cycles efficiently.</p>
          </div>
          <Link href="/dashboard/buyer/create">
            <Button className="bg-primary hover:bg-primary/90 text-white rounded-xl h-11 px-6 shadow-lg shadow-primary/20 font-bold transition-all hover:scale-105">
              <PlusCircle className="mr-2 h-5 w-5" />
              New RFQ
            </Button>
          </Link>
        </div>

        {rfqsError && (
          <div className="p-4 bg-destructive/10 text-destructive rounded-2xl flex items-center gap-3">
            <AlertCircle className="h-5 w-5" />
            <p className="text-sm font-medium">Error loading data: {rfqsError.message}</p>
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, i) => (
            <Card key={i} className="border-none shadow-sm rounded-2xl group hover:shadow-md transition-all">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                    <stat.icon className="h-5 w-5" />
                  </div>
                  <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full uppercase tracking-tighter">{stat.change}</span>
                </div>
                <h3 className="text-sm font-medium text-slate-500">{stat.label}</h3>
                <p className="text-2xl font-extrabold text-slate-900 mt-1">{stat.value}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <Card className="lg:col-span-2 border-none shadow-sm rounded-2xl overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-6">
              <div>
                <CardTitle className="text-xl font-bold">Recent Requests</CardTitle>
                <CardDescription>Track the status of your live procurement cycles.</CardDescription>
              </div>
              <Link href="/dashboard/buyer/rfqs">
                <Button variant="ghost" className="text-primary font-bold text-sm hover:bg-primary/5">View All</Button>
              </Link>
            </CardHeader>
            <CardContent>
              {isRFQsLoading ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : sortedRFQs && sortedRFQs.length > 0 ? (
                <div className="space-y-4">
                  {sortedRFQs.map((rfq) => (
                    <div key={rfq.id} className="flex items-center justify-between p-4 rounded-xl border border-slate-100 hover:bg-slate-50 transition-all group">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold text-primary bg-primary/5 px-2 py-0.5 rounded uppercase tracking-wider">
                            {rfq.id.substring(0, 8)}
                          </span>
                          <h4 className="font-bold text-slate-900">{rfq.title}</h4>
                        </div>
                        <div className="flex items-center gap-3 text-xs text-slate-500">
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {formatTimestamp(rfq.createdAt)}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <Badge variant={rfq.status === 'OPEN' ? 'secondary' : 'outline'} className="rounded-md font-bold text-[10px]">
                          {rfq.status || 'OPEN'}
                        </Badge>
                        <Link href={`/dashboard/buyer/rfq/${rfq.id}`}>
                          <Button variant="ghost" size="icon" className="rounded-full hover:bg-primary hover:text-white transition-all">
                            <ArrowUpRight className="h-4 w-4" />
                          </Button>
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
                  <p className="text-slate-500 font-medium">No RFQs found.</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm rounded-2xl">
            <CardHeader>
              <CardTitle className="text-xl font-bold">Notifications</CardTitle>
              <CardDescription>Real-time updates on your procurement actions.</CardDescription>
            </CardHeader>
            <CardContent>
              {notifications.length > 0 ? (
                <div className="space-y-6">
                  {notifications.map((notif) => (
                    <Link key={notif.id} href={notif.href} className="flex gap-4 group">
                      <div className={cn("h-10 w-10 rounded-xl bg-slate-50 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform", notif.color)}>
                        <notif.icon className="h-5 w-5" />
                      </div>
                      <div className="space-y-1 overflow-hidden">
                        <p className="text-sm text-slate-900 leading-tight font-bold group-hover:text-primary transition-colors">
                          {notif.title}
                        </p>
                        <p className="text-xs text-slate-500 line-clamp-1">{notif.description}</p>
                        <p className="text-[10px] text-slate-400 font-bold uppercase">{formatTimestamp(notif.time)}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <p className="text-sm text-slate-500 italic">No new activity.</p>
                </div>
              )}
              
              <Button 
                className="w-full mt-8 bg-slate-50 text-slate-600 hover:bg-slate-100 border-none rounded-xl font-bold" 
                variant="outline"
                onClick={handleClearNotifications}
              >
                Clear All
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  )
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
