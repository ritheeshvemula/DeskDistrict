"use client"

import * as React from "react"
import { useRouter, useParams } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"
import { 
  ArrowLeft, 
  Loader2,
  Building2,
  Clock,
  Send,
  CheckCircle2
} from "lucide-react"

import { DashboardLayout } from "@/components/dashboard/dashboard-layout"
import { Button } from "@/components/ui/button"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { useFirebase, useUser, useDoc, useMemoFirebase } from "@/firebase"
import { doc, collection, addDoc, serverTimestamp } from "firebase/firestore"
import { errorEmitter } from "@/firebase/error-emitter"
import { FirestorePermissionError } from "@/firebase/errors"
import { Badge } from "@/components/ui/badge"

const quoteSchema = z.object({
  price: z.string().refine((val) => !isNaN(Number(val)) && Number(val) > 0, {
    message: "Price must be a positive number",
  }),
  currency: z.string().min(1, "Please select a currency"),
  details: z.string().min(10, "Please provide more details about your offer"),
})

export default function SubmitQuotePage() {
  const params = useParams()
  const rfqId = params.id as string
  const router = useRouter()
  const { toast } = useToast()
  const { user } = useUser()
  const { firestore } = useFirebase()
  const [isSubmitting, setIsSubmitting] = React.useState(false)

  const rfqDocRef = useMemoFirebase(() => {
    if (!firestore || !rfqId) return null
    return doc(firestore, "rfqs", rfqId)
  }, [firestore, rfqId])

  const { data: rfq, isLoading: isRfqLoading } = useDoc(rfqDocRef)

  const form = useForm<z.infer<typeof quoteSchema>>({
    resolver: zodResolver(quoteSchema),
    defaultValues: {
      price: "",
      currency: "INR",
      details: "",
    },
  })

  async function onSubmit(values: z.infer<typeof quoteSchema>) {
    if (!user || !rfq) return
    setIsSubmitting(true)

    const quoteData = {
      rfqId: rfqId,
      rfqTitle: rfq.title,
      vendorId: user.uid,
      buyerId: rfq.buyerId,
      price: Number(values.price),
      currency: values.currency,
      details: values.details,
      status: "SUBMITTED",
      submissionDate: serverTimestamp(),
      createdAt: serverTimestamp(),
    }

    try {
      const quotesRef = collection(firestore, "quotes")
      await addDoc(quotesRef, quoteData)
      
      toast({
        title: "Quote Submitted Successfully",
        description: "The buyer will be notified of your proposal.",
      })
      
      router.push("/dashboard/vendor/quotes")
    } catch (error: any) {
      errorEmitter.emit('permission-error', new FirestorePermissionError({
        path: `quotes`,
        operation: 'create',
        requestResourceData: quoteData,
      }))
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isRfqLoading) {
    return (
      <DashboardLayout role="VENDOR">
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    )
  }

  if (!rfq) {
    return (
      <DashboardLayout role="VENDOR">
        <div className="text-center py-20">
          <h2 className="text-2xl font-bold text-slate-900">RFQ Not Found</h2>
          <p className="text-slate-500 mt-2">This request might have been closed or removed.</p>
          <Button variant="outline" className="mt-6" onClick={() => router.push("/dashboard/vendor/market")}>
            Back to Market
          </Button>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout role="VENDOR">
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Submit Your Quote</h1>
            <p className="text-slate-500 font-medium">Proposal for RFQ: {rfq.title}</p>
          </div>
          <Badge className="bg-emerald-50 text-emerald-600 border-none px-3 py-1 text-sm font-bold">
            <CheckCircle2 className="h-3.5 w-3.5 mr-1" />
            OPEN MARKET
          </Badge>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                <Card className="border-none shadow-sm rounded-2xl">
                  <CardHeader>
                    <CardTitle className="text-xl font-bold">Financial Proposal</CardTitle>
                    <CardDescription>Specify your pricing and terms in INR for this request.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <FormField
                        control={form.control}
                        name="price"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Total Quote Amount</FormLabel>
                            <FormControl>
                              <div className="relative">
                                <span className="absolute left-3 top-3 text-sm font-bold text-slate-400">₹</span>
                                <Input placeholder="0.00" className="pl-8 h-11 rounded-xl" {...field} />
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="currency"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Currency</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger className="h-11 rounded-xl">
                                  <SelectValue placeholder="Select currency" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="INR">INR - Indian Rupee (₹)</SelectItem>
                                <SelectItem value="USD">USD - US Dollar ($)</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={form.control}
                      name="details"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Proposal Details & Clarifications</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="Detail your value proposition, delivery timelines, and warranty terms..." 
                              className="min-h-[200px] rounded-xl resize-none" 
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>

                <div className="flex justify-end gap-4">
                  <Button type="button" variant="ghost" onClick={() => router.back()} className="h-12 px-8 rounded-xl font-bold">
                    Cancel
                  </Button>
                  <Button type="submit" className="h-12 px-10 bg-primary hover:bg-primary/90 text-white rounded-xl font-bold shadow-lg shadow-primary/20" disabled={isSubmitting}>
                    {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
                    Submit Proposal
                  </Button>
                </div>
              </form>
            </Form>
          </div>

          <div className="space-y-6">
            <Card className="border-none shadow-sm rounded-2xl bg-slate-900 text-white">
              <CardHeader>
                <CardTitle className="text-lg">RFQ Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1">
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Category</p>
                  <p className="text-sm font-semibold">{rfq.categoryId?.replace('-', ' ').toUpperCase() || 'GENERAL'}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Deadline</p>
                  <div className="flex items-center gap-2 text-sm font-semibold text-emerald-400">
                    <Clock className="h-4 w-4" />
                    {rfq.dueDate ? new Date(rfq.dueDate).toLocaleDateString() : 'N/A'}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
