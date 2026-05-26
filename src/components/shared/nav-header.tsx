"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { ShieldCheck, LogOut, Loader2, Globe, Grid } from "lucide-react"
import { useUser, useFirebase, useDoc, useMemoFirebase } from "@/firebase"
import { signOut } from "firebase/auth"
import { doc } from "firebase/firestore"

export function NavHeader() {
  const { user, isUserLoading } = useUser()
  const { auth, firestore } = useFirebase()
  const router = useRouter()

  const userDocRef = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null
    return doc(firestore, "users", user.uid)
  }, [firestore, user?.uid])

  const { data: profile, isLoading: isProfileLoading } = useDoc(userDocRef)

  const handleLogout = async () => {
    await signOut(auth)
    router.push('/')
  }

  const role = profile?.role || "BUYER"
  const dashboardHref = `/dashboard/${role.toLowerCase()}`

  return (
    <header className="sticky top-0 z-50 w-full bg-white border-b border-slate-100">
      <div className="container mx-auto flex h-16 items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-6 lg:gap-8">
          <Link href="/" className="flex items-center space-x-2 shrink-0">
            <ShieldCheck className="h-7 w-7 text-primary" />
            <span className="text-xl font-black tracking-tight text-primary">DeskDistrict</span>
          </Link>
          
          <nav className="hidden xl:flex items-center space-x-6 text-[13px] font-semibold text-slate-600">
            <Button variant="ghost" size="sm" className="h-8 px-2 font-semibold flex items-center gap-1.5 hover:bg-slate-50">
              <Grid className="h-4 w-4" />
              Sourcing Categories
            </Button>
            <Link href="/dashboard/vendor/market" className="transition-colors hover:text-primary">Open Marketplace</Link>
            <Link href="/dashboard/buyer/vendors" className="transition-colors hover:text-primary">Verified Suppliers</Link>
            <Link href="#" className="transition-colors hover:text-primary">Enterprise RFQs</Link>
            <Link href="/dashboard/vendor/compliance" className="transition-colors hover:text-primary">Trust & Safety</Link>
          </nav>
        </div>
        
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" className="hidden sm:flex rounded-full">
            <Globe className="h-5 w-5 text-slate-500" />
          </Button>
          <span className="hidden sm:block text-xs font-bold text-slate-400">EN</span>

          {isUserLoading ? (
            <Loader2 className="h-5 w-5 animate-spin text-slate-400" />
          ) : user ? (
            <div className="flex items-center gap-2">
              <Link href={dashboardHref}>
                <Button variant="outline" className="h-9 px-4 rounded-lg text-xs font-bold border-slate-200">
                  Dashboard
                </Button>
              </Link>
              <Button 
                variant="ghost" 
                size="icon"
                onClick={handleLogout} 
                className="h-9 w-9 rounded-full text-slate-400 hover:text-destructive"
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <>
              <Link href="/login" className="hidden sm:block">
                <Button variant="ghost" className="h-9 px-4 text-xs font-bold text-slate-600">
                  Sign In
                </Button>
              </Link>
              <Link href="/register">
                <Button className="h-9 px-6 rounded-lg bg-primary hover:bg-primary/90 text-white text-xs font-bold shadow-sm">
                  Join Now
                </Button>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}