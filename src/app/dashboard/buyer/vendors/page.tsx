"use client"

import { DashboardLayout } from "@/components/dashboard/dashboard-layout"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { 
  Users, 
  Search, 
  MapPin, 
  ShieldCheck, 
  Star,
  ExternalLink,
  Loader2,
  AlertCircle,
  Building2,
  Phone,
  Mail
} from "lucide-react"
import { useMemo, useState } from "react"
import { useFirestore, useCollection, useMemoFirebase } from "@/firebase"
import { collection, query, where } from "firebase/firestore"
import { Input } from "@/components/ui/input"

export default function VendorsPage() {
  const firestore = useFirestore()
  const [searchTerm, setSearchTerm] = useState("")

  const vendorsQuery = useMemoFirebase(() => {
    if (!firestore) return null
    return query(
      collection(firestore, "users"), 
      where("role", "==", "VENDOR")
    )
  }, [firestore])

  const { data: vendors, isLoading, error } = useCollection(vendorsQuery)

  const filteredVendors = useMemo(() => {
    if (!vendors) return []
    return vendors.filter(v => 
      v.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.email.toLowerCase().includes(searchTerm.toLowerCase())
    )
  }, [vendors, searchTerm])

  return (
    <DashboardLayout role="BUYER">
      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">Verified Vendors</h1>
            <p className="text-slate-500 mt-1">Discover and connect with top-tier suppliers on ProcureFlow.</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" className="rounded-xl border-slate-200 text-slate-600 h-11">
              Invite Vendor
            </Button>
          </div>
        </div>

        {error && (
          <div className="p-4 bg-destructive/10 text-destructive rounded-2xl flex items-center gap-3">
            <AlertCircle className="h-5 w-5" />
            <p className="text-sm font-medium">Error loading vendors: {error.message}</p>
          </div>
        )}

        <div className="relative max-w-2xl mx-auto">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
          <Input 
            placeholder="Search vendors by name, category, or industry..." 
            className="pl-12 h-14 rounded-2xl border-none shadow-sm bg-white text-lg focus:ring-2 focus:ring-primary/20"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
          </div>
        ) : filteredVendors.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredVendors.map((vendor) => (
              <Card key={vendor.id} className="border-none shadow-sm rounded-2xl overflow-hidden group hover:shadow-md transition-all">
                <CardHeader className="relative pb-0">
                  <div className="flex justify-between items-start">
                    <Avatar className="h-16 w-16 border-4 border-white shadow-sm rounded-2xl">
                      <AvatarImage src={`https://picsum.photos/seed/${vendor.name}/100/100`} />
                      <AvatarFallback className="rounded-2xl bg-primary/10 text-primary font-bold text-xl">
                        {vendor.name.substring(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <Badge className="bg-emerald-50 text-emerald-600 border-none rounded-full flex items-center gap-1 px-3 py-1">
                      <ShieldCheck className="h-3 w-3" />
                      Verified
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="pt-4 space-y-4">
                  <div>
                    <h3 className="text-xl font-bold text-slate-900 group-hover:text-primary transition-colors">
                      {vendor.name}
                    </h3>
                    <div className="flex items-center gap-1.5 text-amber-500 text-sm font-bold mt-1">
                      <Star className="h-4 w-4 fill-current" />
                      4.9 <span className="text-slate-400 font-medium">(24 Reviews)</span>
                    </div>
                  </div>

                  <div className="space-y-2 text-sm text-slate-500">
                    <div className="flex items-center gap-2">
                      <Building2 className="h-4 w-4 text-slate-300" />
                      <span>Enterprise Supplier</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-slate-300" />
                      <span>{vendor.email}</span>
                    </div>
                    {vendor.phoneNumber && (
                      <div className="flex items-center gap-2">
                        <Phone className="h-4 w-4 text-slate-300" />
                        <span>{vendor.phoneNumber}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2 pt-2">
                    <Badge variant="secondary" className="bg-slate-100 text-slate-600 border-none rounded-md text-[10px] font-bold">IT SERVICES</Badge>
                    <Badge variant="secondary" className="bg-slate-100 text-slate-600 border-none rounded-md text-[10px] font-bold">CONSULTING</Badge>
                  </div>

                  <div className="pt-4 border-t flex gap-2">
                    <Button variant="ghost" className="flex-1 rounded-xl text-primary font-bold hover:bg-primary/5">
                      View Profile
                    </Button>
                    <Button size="icon" variant="ghost" className="rounded-xl border border-slate-100">
                      <ExternalLink className="h-4 w-4 text-slate-400" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-white rounded-3xl shadow-sm border border-slate-100">
            <div className="h-20 w-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <Users className="h-10 w-10 text-slate-200" />
            </div>
            <h3 className="text-2xl font-bold text-slate-900">No vendors found</h3>
            <p className="text-slate-500 max-w-sm mx-auto mt-2">
              We couldn't find any vendors matching "{searchTerm}". Try broadening your search criteria.
            </p>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
