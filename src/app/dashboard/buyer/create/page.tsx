"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"
import { 
  FilePlus, 
  ArrowLeft, 
  Loader2,
  Calendar as CalendarIcon,
  Package,
  Plus,
  Trash2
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
import { useFirebase, useUser } from "@/firebase"
import { collection, addDoc, serverTimestamp } from "firebase/firestore"
import { errorEmitter } from "@/firebase/error-emitter"
import { FirestorePermissionError } from "@/firebase/errors"

const rfqSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters"),
  description: z.string().min(20, "Please provide a more detailed description"),
  categoryId: z.string().min(1, "Please select a category"),
  dueDate: z.string().min(1, "Please select a due date"),
})

const CATEGORIES = [
  { id: "it-services", name: "IT Services" },
  { id: "office-supplies", name: "Office Supplies" },
  { id: "logistics", name: "Logistics" },
  { id: "marketing", name: "Marketing" },
]

export default function CreateRFQPage() {
  const router = useRouter()
  const { toast } = useToast()
  const { user } = useUser()
  const { firestore } = useFirebase()
  const [isLoading, setIsLoading] = React.useState(false)

  const form = useForm<z.infer<typeof rfqSchema>>({
    resolver: zodResolver(rfqSchema),
    defaultValues: {
      title: "",
      description: "",
      categoryId: "",
      dueDate: "",
    },
  })

  async function onSubmit(values: z.infer<typeof rfqSchema>) {
    if (!user) return
    setIsLoading(true)

    const rfqData = {
      ...values,
      buyerId: user.uid,
      status: "OPEN",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }

    try {
      const rfqsRef = collection(firestore, "rfqs")
      const docRef = await addDoc(rfqsRef, rfqData)
      
      toast({
        title: "RFQ Created Successfully",
        description: "Your request for quotation is now live on the market.",
      })
      
      router.push("/dashboard/buyer")
    } catch (error: any) {
      errorEmitter.emit('permission-error', new FirestorePermissionError({
        path: 'rfqs',
        operation: 'create',
        requestResourceData: rfqData,
      }))
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <DashboardLayout role="BUYER">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Create New RFQ</h1>
            <p className="text-slate-500">Define your requirements to receive competitive quotes.</p>
          </div>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <Card className="border-none shadow-sm rounded-2xl">
              <CardHeader>
                <CardTitle className="text-xl font-bold">General Information</CardTitle>
                <CardDescription>Enter the basic details of your procurement request.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>RFQ Title</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Annual Office Furniture Upgrade" className="h-11 rounded-xl" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="categoryId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Category</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger className="h-11 rounded-xl">
                              <SelectValue placeholder="Select a category" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {CATEGORIES.map(cat => (
                              <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="dueDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Submission Deadline</FormLabel>
                        <FormControl>
                          <Input type="date" className="h-11 rounded-xl" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Detailed Description & Specifications</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Describe your requirements, quantity, quality standards, and any specific terms..." 
                          className="min-h-[150px] rounded-xl resize-none" 
                          {...field} 
                        />
                      </FormControl>
                      <FormDescription>
                        Be specific to help vendors provide more accurate quotes.
                      </FormDescription>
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
              <Button type="submit" className="h-12 px-10 bg-primary hover:bg-primary/90 text-white rounded-xl font-bold shadow-lg shadow-primary/20" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Publishing...
                  </>
                ) : (
                  <>
                    <FilePlus className="mr-2 h-5 w-5" />
                    Publish RFQ
                  </>
                )}
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </DashboardLayout>
  )
}