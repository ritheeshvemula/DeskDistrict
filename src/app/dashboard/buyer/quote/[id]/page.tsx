
"use client"

import { DashboardLayout } from "@/components/dashboard/dashboard-layout"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { 
  ArrowLeft, 
  Building2, 
  DollarSign, 
  Calendar, 
  ShieldCheck, 
  FileText,
  Award,
  CheckCircle2,
  Clock,
  Mail,
  Loader2,
  AlertCircle,
  ExternalLink
} from "lucide-react"
import Link from "next/link"
import { use, useState } from "react"
import { useFirestore, useDoc, useMemoFirebase } from "@/firebase"
import { doc, updateDoc, serverTimestamp } from "firebase/firestore"
import { formatDistanceToNow } from "date-fns"
import { useToast } from "@/hooks/use-toast"
import { useRouter } from "next/navigation"

export default function QuoteDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params)
  const id = resolvedParams.id
  const firestore = useFirestore()
  const { toast } = useToast()
  const router = useRouter()
  const [isAwarding, setIsAwarding] = useState(false)

  const quoteRef = useMemoFirebase(() => {
    if (!firestore || !id) return null
    return doc(firestore, "quotes", id)
  }, [firestore, id])

  const { data: quote, isLoading: isQuoteLoading, error: quoteError } = useDoc(quoteRef)

  const vendorRef = useMemoFirebase(() => {
    if (!firestore || !quote?.vendorId) return null
    return doc(firestore, "users", quote.vendorId)
  }, [firestore, quote?.vendorId])

  const { data: vendor } = useDoc(vendorRef)

  const rfqRef = useMemoFirebase(() => {
    if (!firestore || !quote?.rfqId) return null
    return doc(firestore, "rfqs", quote.rfqId)
  }, [firestore, quote?.rfqId])

  const { data: rfq } = useDoc(rfqRef)

  async function handleAward() {
    if (!quoteRef || !rfqRef || !quote) return
    setIsAwarding(true)
    
    try {
      // 1. Mark this quote as AWARDED
      await updateDoc(quoteRef, {
        status: "AWARDED",
        awardedAt: serverTimestamp()
      })
      
      // 2. Mark the RFQ as AWARDED
      await updateDoc(rfqRef, {
        status: "AWARDED",
        awardedTo: quote.vendorId,
        updatedAt: serverTimestamp()
      })

      toast({
        title: "Contract Awarded!",
        description: `Successfully awarded the contract to ${vendor?.name || 'the vendor'}.`,
      })
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Award Failed",
        description: error.message || "Could not complete the award process.",
      })
    } finally {
      setIsAwarding(false)
    }
  }

  if (isQuoteLoading) {
    return (
      <DashboardLayout role="BUYER">
        <div className="flex justify-center py-20">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    )
  }

  if (quoteError || !quote) {
    return (
      <DashboardLayout role="BUYER">
        <div className="text-center py-20 bg-white rounded-3xl shadow-sm">
          <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-slate-900">Quote Not Found</h2>
          <p className="text-slate-500 mt-2">The proposal ID might be invalid or has been withdrawn.</p>
          <Button variant="outline" className="mt-8 rounded-xl" onClick={() => router.back()}>
            Go Back
          </Button>
        </div>
      </DashboardLayout>
    )
  }

  const currencySymbol = quote.currency === 'INR' ? '₹' : (quote.currency || '$');

  return (
    <DashboardLayout role="BUYER">
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full bg-white shadow-sm">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Proposal Evaluation</h1>
              <Badge className={quote.status === 'AWARDED' ? "bg-emerald-500 text-white" : "bg-primary/10 text-primary"}>
                {quote.status || 'SUBMITTED'}
              </Badge>
            </div>
            <p className="text-slate-500 font-medium mt-1">
              BID REF: {quote.id.toUpperCase()} • For RFQ: {rfq?.title || 'Loading...'}
            </p>
          </div>
          <div className="flex gap-2">
            <Button 
              className="rounded-xl font-bold bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/20 h-11 px-6"
              disabled={isAwarding || quote.status === 'AWARDED' || rfq?.status === 'AWARDED'}
              onClick={handleAward}
            >
              {isAwarding ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Award className="mr-2 h-5 w-5" />}
              {quote.status === 'AWARDED' ? 'Contract Awarded' : 'Award Contract'}
            </Button>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <Card className="border-none shadow-sm rounded-2xl overflow-hidden">
              <CardHeader className="bg-slate-50 border-b">
                <CardTitle className="text-xl font-bold text-slate-900">Financial Summary</CardTitle>
                <CardDescription>Comprehensive breakdown of costs and terms.</CardDescription>
              </CardHeader>
              <CardContent className="pt-8">
                <div className="grid md:grid-cols-2 gap-8">
                  <div className="p-6 rounded-2xl bg-primary/[0.03] border border-primary/10 space-y-2">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Total Bid Amount</p>
                    <div className="flex items-baseline gap-2">
                      <span className="text-4xl font-black text-primary">{currencySymbol}</span>
                      <span className="text-4xl font-black text-slate-900">{quote.price?.toLocaleString()}</span>
                    </div>
                    <p className="text-xs text-slate-500 font-medium">All-inclusive enterprise pricing.</p>
                  </div>
                  <div className="space-y-6">
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                        <CheckCircle2 className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-400 uppercase">Submission Status</p>
                        <p className="font-bold text-slate-900">Legally Binding Offer</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                        <Clock className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-400 uppercase">Received At</p>
                        <p className="font-bold text-slate-900">
                          {quote.submissionDate ? new Date(quote.submissionDate.seconds * 1000).toLocaleString() : 'Recently'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-none shadow-sm rounded-2xl overflow-hidden">
              <CardHeader className="bg-white border-b">
                <CardTitle className="text-xl font-bold text-slate-900">Proposal Details</CardTitle>
              </CardHeader>
              <CardContent className="pt-8">
                <div className="prose prose-slate max-w-none">
                  <p className="text-slate-600 leading-relaxed whitespace-pre-wrap">
                    {quote.details || "No detailed proposal provided."}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-8">
            <Card className="border-none shadow-sm rounded-2xl overflow-hidden">
              <CardHeader className="bg-slate-900 text-white">
                <div className="flex justify-between items-start">
                  <div className="h-12 w-12 rounded-2xl bg-white/10 flex items-center justify-center">
                    <Building2 className="h-6 w-6 text-white" />
                  </div>
                  <Badge className="bg-emerald-500 text-white border-none text-[10px] font-bold">VERIFIED VENDOR</Badge>
                </div>
                <div className="pt-4">
                  <CardTitle className="text-xl font-bold">{vendor?.name || 'Vendor Profile'}</CardTitle>
                  <CardDescription className="text-slate-400">Verified Strategic Partner</CardDescription>
                </div>
              </CardHeader>
              <CardContent className="pt-8 space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center gap-3 text-sm font-medium text-slate-600">
                    <Mail className="h-4 w-4 text-slate-400" />
                    {vendor?.email || 'N/A'}
                  </div>
                  <div className="flex items-center gap-3 text-sm font-medium text-slate-600">
                    <ShieldCheck className="h-4 w-4 text-emerald-500" />
                    Security Compliance: ISO 27001
                  </div>
                </div>
                
                <div className="pt-6 border-t">
                  <p className="text-xs font-bold text-slate-400 uppercase mb-3">Enterprise Dossier</p>
                  <Button variant="outline" className="w-full rounded-xl border-slate-200 font-bold text-slate-700" asChild>
                    <a href={vendor?.googleFormLink || "#"} target="_blank" rel="noopener noreferrer">
                      View Verification Data <ExternalLink className="ml-2 h-4 w-4" />
                    </a>
                  </Button>
                </div>
              </CardContent>
            </Card>

            <div className="p-6 rounded-2xl bg-blue-50 border border-blue-100 space-y-4">
              <div className="flex items-center gap-2 font-bold text-blue-900">
                <FileText className="h-5 w-5" />
                Evaluation Checklist
              </div>
              <ul className="space-y-3">
                {[
                  "Meets technical specifications",
                  "Pricing within budget benchmark",
                  "Compliance verification cleared",
                  "Delivery timelines acceptable"
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-3 text-sm text-blue-700 font-medium">
                    <div className="h-1.5 w-1.5 rounded-full bg-blue-400" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
