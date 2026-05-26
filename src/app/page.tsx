"use client"

import { NavHeader } from "@/components/shared/nav-header"
import { Button } from "@/components/ui/button"
import { 
  ShieldCheck, 
  Search, 
  Globe, 
  Zap, 
  CheckCircle 
} from "lucide-react"
import Link from "next/link"
import { useUser, useFirebase, useDoc, useMemoFirebase } from "@/firebase"
import { doc } from "firebase/firestore"
import { Input } from "@/components/ui/input"
import * as React from "react"

export default function LandingPage() {
  const { user } = useUser()
  const { firestore } = useFirebase()

  const userDocRef = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null
    return doc(firestore, "users", user.uid)
  }, [firestore, user?.uid])

  const { data: profile } = useDoc(userDocRef)
  const role = profile?.role || "BUYER"
  const dashboardHref = `/dashboard/${role.toLowerCase()}`

  return (
    <div className="flex flex-col min-h-screen bg-white text-slate-900">
      <NavHeader />
      
      <main className="flex-1">
        {/* Hero Section */}
        <section className="px-4 sm:px-6 py-6">
          <div className="container mx-auto">
            <div className="relative rounded-[2.5rem] bg-primary overflow-hidden p-8 lg:p-24 text-center text-white min-h-[550px] flex flex-col items-center justify-center">
              <div className="absolute inset-0 opacity-10 pointer-events-none" 
                   style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '40px 40px' }}></div>
              
              <div className="relative z-10 max-w-4xl mx-auto space-y-12">
                <div className="space-y-4">
                  <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/20 text-xs font-bold uppercase tracking-widest backdrop-blur-sm">
                    <CheckCircle className="h-3.5 w-3.5 text-emerald-400" />
                    Verified Global Sourcing
                  </span>
                  <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight leading-[1.1]">
                    The modern way to <br />
                    <span className="text-secondary">Equip Your Office</span>
                  </h1>
                  <p className="text-lg md:text-xl text-white/80 max-w-2xl mx-auto font-medium">
                    DeskDistrict connects enterprise buyers with verified workspace vendors through a transparent, automated bidding ecosystem.
                  </p>
                </div>

                {/* Search Interface */}
                <div className="w-full max-w-3xl mx-auto relative group">
                  <div className="relative flex items-center bg-white rounded-2xl p-2 shadow-2xl transition-all group-focus-within:ring-8 group-focus-within:ring-white/10">
                    <div className="flex items-center px-4 border-r border-slate-100 shrink-0">
                      <Search className="h-5 w-5 text-slate-400" />
                    </div>
                    <Input 
                      placeholder="Search Office Furniture, Workspace Solutions..." 
                      className="border-none bg-transparent h-14 px-4 text-slate-900 text-lg placeholder:text-slate-400 focus-visible:ring-0 focus-visible:ring-offset-0 flex-1"
                    />
                    <Button size="lg" className="h-12 px-10 rounded-xl bg-primary hover:bg-primary/90 text-white font-bold text-base flex items-center gap-2 shadow-lg shadow-primary/20">
                      Search
                    </Button>
                  </div>
                </div>

                <div className="flex flex-wrap justify-center items-center gap-3 text-sm">
                  <span className="text-white/60 font-medium">Popular Categories:</span>
                  {['Ergonomic Chairs', 'Office Desks', 'Meeting Room Pods', 'Lounge Furniture', 'IT Setup'].map(item => (
                    <button key={item} className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-xl border border-white/10 transition-all hover:scale-105 active:scale-95 backdrop-blur-md">
                      {item}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Value Proposition Grid */}
        <section className="py-24">
          <div className="container mx-auto px-6">
            <div className="text-center max-w-3xl mx-auto mb-20 space-y-4">
              <h2 className="text-3xl md:text-5xl font-bold text-slate-900 tracking-tight">Enterprise-grade workspace sourcing</h2>
              <p className="text-slate-500 text-lg font-medium">DeskDistrict removes the friction from B2B procurement with integrated verification and real-time bidding.</p>
            </div>
            <div className="grid lg:grid-cols-3 gap-12">
              <div className="space-y-6 group">
                <div className="h-14 w-14 rounded-2xl bg-blue-50 text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-all">
                  <Globe className="h-7 w-7" />
                </div>
                <div className="space-y-3">
                  <h4 className="text-xl font-bold">Global Vendor Network</h4>
                  <p className="text-slate-500 leading-relaxed font-medium">
                    Access a massive network of pre-vetted suppliers specializing in modern office design and high-quality workspace assets.
                  </p>
                </div>
              </div>
              <div className="space-y-6 group">
                <div className="h-14 w-14 rounded-2xl bg-blue-50 text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-all">
                  <Zap className="h-7 w-7" />
                </div>
                <div className="space-y-3">
                  <h4 className="text-xl font-bold">Rapid Bid Cycles</h4>
                  <p className="text-slate-500 leading-relaxed font-medium">
                    Automate your RFQ process. Receive, compare, and award workspace contracts faster than traditional procurement methods.
                  </p>
                </div>
              </div>
              <div className="space-y-6 group">
                <div className="h-14 w-14 rounded-2xl bg-blue-50 text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-all">
                  <ShieldCheck className="h-7 w-7" />
                </div>
                <div className="space-y-3">
                  <h4 className="text-xl font-bold">Trust & Transparency</h4>
                  <p className="text-slate-500 leading-relaxed font-medium">
                    Every bid is time-stamped and every vendor is verified, ensuring absolute integrity in every workspace award.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-slate-50 border-t border-slate-100 py-20">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-start gap-12">
            <div className="space-y-6">
              <Link href="/" className="flex items-center space-x-2">
                <ShieldCheck className="h-8 w-8 text-primary" />
                <span className="text-2xl font-black tracking-tighter text-primary">DeskDistrict</span>
              </Link>
              <p className="text-slate-500 max-w-xs text-sm font-medium leading-relaxed">
                Empowering businesses with a transparent, efficient, and global procurement infrastructure for modern workspaces.
              </p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-16">
              <div className="space-y-5">
                <h5 className="font-bold text-slate-900 uppercase text-xs tracking-widest">Platform</h5>
                <ul className="space-y-3 text-sm font-medium text-slate-500">
                  <li><Link href="#" className="hover:text-primary transition-colors">How it works</Link></li>
                  <li><Link href="#" className="hover:text-primary transition-colors">Vendor Verification</Link></li>
                  <li><Link href="#" className="hover:text-primary transition-colors">RFQ Management</Link></li>
                </ul>
              </div>
              <div className="space-y-5">
                <h5 className="font-bold text-slate-900 uppercase text-xs tracking-widest">Support</h5>
                <ul className="space-y-3 text-sm font-medium text-slate-500">
                  <li><Link href="#" className="hover:text-primary transition-colors">Help Center</Link></li>
                  <li><Link href="#" className="hover:text-primary transition-colors">Contact Us</Link></li>
                  <li><Link href="#" className="hover:text-primary transition-colors">Documentation</Link></li>
                </ul>
              </div>
              <div className="space-y-5">
                <h5 className="font-bold text-slate-900 uppercase text-xs tracking-widest">Trust</h5>
                <ul className="space-y-3 text-sm font-medium text-slate-500">
                  <li><Link href="#" className="hover:text-primary transition-colors">Terms of Service</Link></li>
                  <li><Link href="#" className="hover:text-primary transition-colors">Privacy Policy</Link></li>
                  <li><Link href="#" className="hover:text-primary transition-colors">Security Audit</Link></li>
                </ul>
              </div>
            </div>
          </div>
          <div className="mt-20 pt-8 border-t border-slate-200 flex flex-col sm:flex-row justify-between items-center gap-6">
            <p className="text-xs text-slate-400 font-bold">© {new Date().getFullYear()} DESKDISTRICT TECHNOLOGIES INC. ALL RIGHTS RESERVED.</p>
            <div className="flex gap-8 text-xs font-bold text-slate-400 uppercase tracking-widest">
              <Link href="#" className="hover:text-primary transition-colors">LinkedIn</Link>
              <Link href="#" className="hover:text-primary transition-colors">Twitter</Link>
              <Link href="#" className="hover:text-primary transition-colors">Status</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}