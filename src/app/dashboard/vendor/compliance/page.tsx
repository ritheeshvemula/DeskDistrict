"use client"

import { DashboardLayout } from "@/components/dashboard/dashboard-layout"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { 
  ShieldCheck, 
  FileText, 
  CheckCircle2, 
  AlertCircle, 
  Loader2,
  ExternalLink,
  Globe,
  Lock,
  Building2
} from "lucide-react"
import { useUser, useFirestore, useDoc, useMemoFirebase } from "@/firebase"
import { doc, updateDoc, serverTimestamp } from "firebase/firestore"
import { useState } from "react"
import { Input } from "@/components/ui/input"
import { useToast } from "@/hooks/use-toast"
import { errorEmitter } from "@/firebase/error-emitter"
import { FirestorePermissionError } from "@/firebase/errors"

export default function CompliancePage() {
  const { user } = useUser()
  const firestore = useFirestore()
  const { toast } = useToast()
  const [isUpdating, setIsUpdating] = useState(false)

  const userDocRef = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null
    return doc(firestore, "users", user.uid)
  }, [firestore, user?.uid])

  const { data: profile, isLoading } = useDoc(userDocRef)

  async function handleUpdateCompliance(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!userDocRef || !profile) return

    const formData = new FormData(e.currentTarget)
    const googleFormLink = formData.get("googleFormLink") as string

    setIsUpdating(true)
    const updateData = {
      googleFormLink,
      updatedAt: serverTimestamp(),
    }

    try {
      await updateDoc(userDocRef, updateData)
      toast({
        title: "Compliance Profile Updated",
        description: "Your verification documents have been saved.",
      })
    } catch (error: any) {
      errorEmitter.emit('permission-error', new FirestorePermissionError({
        path: userDocRef.path,
        operation: 'update',
        requestResourceData: updateData,
      }))
    } finally {
      setIsUpdating(false)
    }
  }

  if (isLoading) {
    return (
      <DashboardLayout role="VENDOR">
        <div className="flex justify-center py-20">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout role="VENDOR">
      <div className="max-w-4xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Compliance & Trust</h1>
          <p className="text-slate-500 mt-1">Manage your enterprise verification and compliance documentation.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          <div className="md:col-span-2 space-y-8">
            <Card className="border-none shadow-sm rounded-2xl overflow-hidden">
              <CardHeader className="bg-slate-900 text-white">
                <div className="flex items-center gap-3">
                  <ShieldCheck className="h-6 w-6 text-emerald-400" />
                  <div>
                    <CardTitle className="text-lg">Verification Profile</CardTitle>
                    <CardDescription className="text-slate-400">Secure link to your primary compliance dossier.</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-8">
                <form onSubmit={handleUpdateCompliance} className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700">Google Form Dossier Link</label>
                    <div className="relative">
                      <Globe className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                      <Input 
                        name="googleFormLink"
                        defaultValue={profile?.googleFormLink || ""}
                        placeholder="https://docs.google.com/forms/..." 
                        className="pl-10 h-12 rounded-xl border-slate-200"
                        required
                      />
                    </div>
                    <p className="text-xs text-slate-500">
                      This link provides buyers access to your ISO certifications, local business registrations, and tax compliance documents.
                    </p>
                  </div>
                  <Button 
                    type="submit" 
                    className="w-full h-12 rounded-xl bg-primary hover:bg-primary/90 text-white font-bold shadow-lg shadow-primary/20"
                    disabled={isUpdating}
                  >
                    {isUpdating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <FileText className="mr-2 h-4 w-4" />}
                    Save Verification Data
                  </Button>
                </form>
              </CardContent>
            </Card>

            <Card className="border-none shadow-sm rounded-2xl">
              <CardHeader>
                <CardTitle className="text-lg font-bold">Standard Certifications</CardTitle>
                <CardDescription>Industry standards we track for your profile.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  { name: "ISO 27001", desc: "Information Security Management", status: "Verified" },
                  { name: "GDPR Compliance", desc: "Data Protection standards", status: "Active" },
                  { name: "Anti-Bribery Policy", desc: "Enterprise integrity pledge", status: "Verified" },
                ].map((cert, i) => (
                  <div key={i} className="flex items-center justify-between p-4 rounded-xl border border-slate-100 bg-slate-50/50">
                    <div>
                      <p className="font-bold text-slate-900">{cert.name}</p>
                      <p className="text-xs text-slate-500">{cert.desc}</p>
                    </div>
                    <div className="flex items-center gap-1.5 text-emerald-600 font-bold text-xs bg-emerald-50 px-3 py-1 rounded-full">
                      <CheckCircle2 className="h-3 w-3" />
                      {cert.status}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="border-none shadow-sm rounded-2xl bg-primary text-white">
              <CardContent className="p-6 space-y-4">
                <div className="h-12 w-12 rounded-xl bg-white/10 flex items-center justify-center">
                  <Lock className="h-6 w-6 text-white" />
                </div>
                <h4 className="font-bold text-lg">Trust Infrastructure</h4>
                <p className="text-sm text-blue-50 leading-relaxed">
                  Your data is stored with enterprise-grade encryption. Only verified buyers can view your detailed compliance dossiers after a mutual match.
                </p>
              </CardContent>
            </Card>

            <div className="p-6 rounded-2xl bg-amber-50 border border-amber-100 space-y-3">
              <div className="flex items-center gap-2 text-amber-700 font-bold text-sm">
                <AlertCircle className="h-4 w-4" />
                Identity Verification
              </div>
              <p className="text-xs text-amber-800 leading-relaxed">
                Ensure your Entity Name matches your official registration documents to avoid delays in high-value contract awards.
              </p>
              <Button variant="link" className="p-0 text-amber-700 text-xs font-bold h-auto">
                Read Verification Guide →
              </Button>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
