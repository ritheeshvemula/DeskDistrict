"use client"

import { DashboardLayout } from "@/components/dashboard/dashboard-layout"
import { LifecycleTracker } from "@/components/shared/lifecycle-tracker"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { 
  ArrowLeft, 
  Download, 
  Share2, 
  CheckCircle, 
  Building2,
  Clock,
  ExternalLink,
  Loader2,
  AlertCircle,
  FileText,
  Eye
} from "lucide-react"
import Link from "next/link"
import { use, useMemo } from "react"
import { useFirestore, useDoc, useMemoFirebase, useCollection } from "@/firebase"
import { doc, collection, query, where } from "firebase/firestore"
import { formatDistanceToNow } from "date-fns"
import { useToast } from "@/hooks/use-toast"

export default function RFQDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params)
  const id = resolvedParams.id
  const firestore = useFirestore()
  const { toast } = useToast()

  const rfqRef = useMemoFirebase(() => {
    if (!firestore || !id) return null
    return doc(firestore, "rfqs", id)
  }, [firestore, id])

  const { data: rfq, isLoading: isRfqLoading, error: rfqError } = useDoc(rfqRef)

  // Fetch real quotes for this RFQ from the top-level collection
  const quotesQuery = useMemoFirebase(() => {
    if (!firestore || !id) return null
    return query(collection(firestore, "quotes"), where("rfqId", "==", id))
  }, [firestore, id])

  const { data: quotes, isLoading: isQuotesLoading } = useCollection(quotesQuery)

  const steps = useMemo(() => {
    if (!rfq) return []
    
    const status = rfq.status || 'OPEN'
    
    return [
      { 
        id: '1', 
        label: 'RFQ Created', 
        description: `Request for Quotation created by ${rfq.buyerId ? 'you' : 'Buyer'}.`, 
        status: 'completed' as const, 
        timestamp: rfq.createdAt ? formatDistanceToNow(new Date(rfq.createdAt.seconds * 1000)) + ' ago' : 'Recently' 
      },
      { 
        id: '2', 
        label: 'Published to Market', 
        description: 'RFQ visible to all verified vendors.', 
        status: 'completed' as const 
      },
      { 
        id: '3', 
        label: 'Bidding Active', 
        description: `${quotes?.length || 0} competitive quotes received.`, 
        status: (status === 'OPEN' ? 'current' : 'completed') as const,
        timestamp: status === 'OPEN' ? 'Ongoing' : 'Closed'
      },
      { 
        id: '4', 
        label: 'Technical Evaluation', 
        description: 'Compliance and technical score review.', 
        status: (status === 'AWARDED' ? 'completed' : (status === 'CLOSED' ? 'current' : 'upcoming')) as const 
      },
      { 
        id: '5', 
        label: 'Final Selection', 
        description: 'Selection and award to the chosen vendor.', 
        status: (status === 'AWARDED' ? 'completed' : 'upcoming') as const,
        timestamp: status === 'AWARDED' ? 'Completed' : ''
      },
    ]
  }, [rfq, quotes])

  async function handleShare() {
    if (!rfq) return;
    
    const shareData = {
      title: `DeskDistrict RFQ: ${rfq.title}`,
      text: `Review the workspace procurement request for ${rfq.title} on DeskDistrict.`,
      url: window.location.href,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(window.location.href);
        toast({
          title: "Link Copied",
          description: "RFQ link has been copied to your clipboard.",
        });
      }
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Share Failed",
        description: "Could not share or copy the link.",
      });
    }
  }

  function handleExport() {
    if (!rfq) return;
    
    // Prepare CSV content
    const rows = [
      ["Field", "Value"],
      ["Title", `"${rfq.title.replace(/"/g, '""')}"`],
      ["ID", rfq.id],
      ["Status", rfq.status || "OPEN"],
      ["Category", rfq.categoryId || "General"],
      ["Created At", rfq.createdAt ? new Date(rfq.createdAt.seconds * 1000).toLocaleString() : "N/A"],
      ["Description", `"${rfq.description.replace(/"/g, '""')}"`],
      [],
      ["Quote Submissions"],
      ["Vendor ID", "Price", "Currency", "Status", "Date"]
    ];

    if (quotes) {
      quotes.forEach(quote => {
        rows.push([
          quote.vendorId,
          quote.price,
          quote.currency || "INR",
          quote.status || "SUBMITTED",
          quote.submissionDate ? new Date(quote.submissionDate.seconds * 1000).toLocaleString() : "N/A"
        ]);
      });
    }

    const csvContent = "data:text/csv;charset=utf-8," 
      + rows.map(e => e.join(",")).join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `RFQ_${rfq.id.substring(0, 8)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast({
      title: "Export Successful",
      description: "The RFQ data has been exported to a CSV file.",
    });
  }

  if (isRfqLoading) {
    return (
      <DashboardLayout role="BUYER">
        <div className="flex justify-center py-20">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    )
  }

  if (rfqError || !rfq) {
    return (
      <DashboardLayout role="BUYER">
        <div className="text-center py-20 bg-white rounded-3xl shadow-sm">
          <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-slate-900">RFQ Not Found</h2>
          <p className="text-slate-500 mt-2">The request ID might be invalid or has been removed.</p>
          <Link href="/dashboard/buyer">
            <Button className="mt-8 rounded-xl">Return to Dashboard</Button>
          </Link>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout role="BUYER">
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-center gap-4">
          <Link href="/dashboard/buyer">
            <Button variant="ghost" size="icon" className="rounded-full bg-white shadow-sm">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-3xl font-bold text-slate-900 tracking-tight">{rfq.title}</h1>
              <Badge className="bg-primary/10 text-primary border-none rounded-md px-3 py-1 font-bold text-xs uppercase">
                {rfq.status || 'OPEN'}
              </Badge>
            </div>
            <p className="text-slate-500 font-medium mt-1">
              REF: {rfq.id.substring(0, 12).toUpperCase()} • {rfq.categoryId?.replace('-', ' ').toUpperCase() || 'GENERAL'} • Created {rfq.createdAt ? new Date(rfq.createdAt.seconds * 1000).toLocaleDateString() : 'Recently'}
            </p>
          </div>
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              className="rounded-xl font-bold bg-white"
              onClick={handleShare}
            >
              <Share2 className="mr-2 h-4 w-4" /> Share
            </Button>
            <Button 
              variant="outline" 
              className="rounded-xl font-bold bg-white"
              onClick={handleExport}
            >
              <Download className="mr-2 h-4 w-4" /> Export
            </Button>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <Card className="border-none shadow-sm rounded-2xl overflow-hidden">
              <CardHeader className="border-b bg-white/50">
                <CardTitle className="text-xl font-bold text-slate-900">Quotes Comparison Matrix</CardTitle>
                <CardDescription>Review submissions from verified vendors.</CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                {isQuotesLoading ? (
                  <div className="flex justify-center py-10">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                ) : quotes && quotes.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b text-left">
                          <th className="pb-4 font-bold text-slate-500 text-xs uppercase tracking-widest">Vendor ID</th>
                          <th className="pb-4 font-bold text-slate-500 text-xs uppercase tracking-widest">Quote Amount</th>
                          <th className="pb-4 font-bold text-slate-500 text-xs uppercase tracking-widest">Status</th>
                          <th className="pb-4 font-bold text-slate-500 text-xs uppercase tracking-widest text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {quotes.map((quote) => (
                          <tr key={quote.id} className="group hover:bg-slate-50/50 transition-colors">
                            <td className="py-5">
                              <div className="flex items-center gap-3">
                                <div className="h-10 w-10 rounded-xl bg-slate-100 flex items-center justify-center">
                                  <Building2 className="h-5 w-5 text-slate-400" />
                                </div>
                                {quote.vendorId && (
                                  <div>
                                    <p className="font-bold text-slate-900">Vendor {quote.vendorId.substring(0, 6).toUpperCase()}</p>
                                    <p className="text-xs text-slate-500">Verified Entity</p>
                                  </div>
                                )}
                              </div>
                            </td>
                            <td className="py-5">
                              <p className="font-bold text-slate-900">{quote.currency === 'INR' ? '₹' : (quote.currency || '₹')} {quote.price?.toLocaleString()}</p>
                              <p className="text-xs text-slate-400">{quote.submissionDate ? formatDistanceToNow(new Date(quote.submissionDate.seconds * 1000)) + ' ago' : 'Recently'}</p>
                            </td>
                            <td className="py-5">
                              <Badge className="bg-emerald-50 text-emerald-600 border-none rounded-md px-2 py-0.5 font-bold uppercase text-[10px]">
                                {quote.status || 'SUBMITTED'}
                              </Badge>
                            </td>
                            <td className="py-5 text-right">
                              <Link href={`/dashboard/buyer/quote/${quote.id}`}>
                                <Button size="sm" className="bg-primary hover:bg-primary/90 text-white font-bold rounded-lg shadow-md shadow-primary/10">
                                  <Eye className="mr-2 h-4 w-4" />
                                  View Details
                                </Button>
                              </Link>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="text-center py-12 bg-slate-50/50 rounded-2xl border-2 border-dashed border-slate-100">
                    <FileText className="h-12 w-12 text-slate-200 mx-auto mb-4" />
                    <p className="text-slate-500 font-medium">No quotes received yet.</p>
                    <p className="text-xs text-slate-400 mt-1">Verified vendors are currently reviewing your request.</p>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="border-none shadow-sm rounded-2xl overflow-hidden">
              <CardHeader className="border-b bg-white/50">
                <CardTitle className="text-xl font-bold text-slate-900">RFQ Specifications</CardTitle>
              </CardHeader>
              <CardContent className="pt-8 space-y-8">
                <div className="grid md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em]">Project Description</p>
                    <p className="text-sm text-slate-600 leading-relaxed font-medium">
                      {rfq.description}
                    </p>
                  </div>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em]">Compliance Requirements</p>
                      <div className="flex flex-wrap gap-2 pt-1">
                        <Badge variant="secondary" className="bg-slate-100 text-slate-600 border-none rounded-md px-2 font-bold text-[10px]">ISO 27001</Badge>
                        <Badge variant="secondary" className="bg-slate-100 text-slate-600 border-none rounded-md px-2 font-bold text-[10px]">LOCAL REG</Badge>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em]">Submission Deadline</p>
                      <div className="flex items-center gap-2 text-sm font-bold text-slate-700">
                        <Clock className="h-4 w-4 text-primary" />
                        {rfq.dueDate ? new Date(rfq.dueDate).toLocaleDateString(undefined, { dateStyle: 'long' }) : 'No deadline set'}
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-8">
            <Card className="border-none shadow-sm rounded-2xl overflow-hidden">
              <CardHeader className="bg-slate-900 text-white">
                <div className="flex items-center gap-2 mb-1">
                  <CheckCircle className="h-5 w-5 text-emerald-400" />
                  <CardTitle className="text-lg">Audit Trail</CardTitle>
                </div>
                <CardDescription className="text-slate-400 text-xs">Immutable process transparency logs.</CardDescription>
              </CardHeader>
              <CardContent className="pt-8">
                <LifecycleTracker steps={steps} />
              </CardContent>
            </Card>

            <Card className="border-none shadow-sm rounded-2xl bg-primary text-white overflow-hidden relative">
              <div className="absolute top-0 right-0 w-20 h-20 bg-white/5 -mr-10 -mt-10 rounded-full"></div>
              <CardContent className="p-6 space-y-4 relative z-10">
                <h4 className="font-bold text-lg">Anti-Corruption Pledge</h4>
                <p className="text-sm text-blue-100 leading-relaxed opacity-90">
                  DeskDistrict ensures all bids remain sealed until the official deadline. Every interaction is cryptographically hashed in our audit logs.
                </p>
                <Button variant="ghost" className="w-full text-white hover:bg-white/10 border border-white/20 rounded-xl font-bold">
                  View Security Audit <ExternalLink className="ml-2 h-4 w-4" />
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}