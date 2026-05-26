"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { 
  LayoutDashboard, 
  FileText, 
  Users, 
  Settings, 
  LogOut,
  Bell,
  Search,
  PlusCircle,
  Package,
  ShieldCheck,
  Loader2,
  Menu
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { useUser, useFirestore, useDoc, useMemoFirebase, useFirebase } from "@/firebase"
import { doc } from "firebase/firestore"
import { signOut } from "firebase/auth"

interface DashboardLayoutProps {
  children: React.ReactNode
  role: 'BUYER' | 'VENDOR'
}

export function DashboardLayout({ children, role }: DashboardLayoutProps) {
  const pathname = usePathname()
  const router = useRouter()
  const { user, isUserLoading } = useUser()
  const { auth } = useFirebase()
  const firestore = useFirestore()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false)

  const userDocRef = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null
    return doc(firestore, "users", user.uid)
  }, [firestore, user?.uid])

  const { data: profile, isLoading: isProfileLoading } = useDoc(userDocRef)

  // Automatic authentication redirection
  React.useEffect(() => {
    if (!isUserLoading && !user) {
      router.push("/login")
      return
    }
  }, [isUserLoading, user, router])

  const handleLogout = async () => {
    try {
      await signOut(auth)
      router.push("/")
    } catch (error) {
      console.error("Logout failed:", error)
    }
  }

  const navItems = role === 'BUYER' ? [
    { name: 'Dashboard', href: '/dashboard/buyer', icon: LayoutDashboard },
    { name: 'My RFQs', href: '/dashboard/buyer/rfqs', icon: FileText },
    { name: 'Create RFQ', href: '/dashboard/buyer/create', icon: PlusCircle },
    { name: 'Vendors', href: '/dashboard/buyer/vendors', icon: Users },
  ] : [
    { name: 'Dashboard', href: '/dashboard/vendor', icon: LayoutDashboard },
    { name: 'Available RFQs', href: '/dashboard/vendor/market', icon: Search },
    { name: 'My Quotes', href: '/dashboard/vendor/quotes', icon: Package },
    { name: 'Compliance', href: '/dashboard/vendor/compliance', icon: ShieldCheck },
  ]

  const userName = profile?.name || user?.email || "User"

  if (isUserLoading || (isProfileLoading && !profile)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    )
  }

  const NavLinks = ({ onClick }: { onClick?: () => void }) => (
    <>
      {navItems.map((item) => (
        <Link
          key={item.name}
          href={item.href}
          onClick={onClick}
          className={cn(
            "flex items-center gap-3 px-3 py-2.5 text-sm font-bold rounded-xl transition-all",
            pathname === item.href 
              ? "bg-primary text-white shadow-lg shadow-primary/20" 
              : "text-slate-500 hover:bg-slate-50 hover:text-primary"
          )}
        >
          <item.icon className="h-5 w-5" />
          {item.name}
        </Link>
      ))}
    </>
  )

  return (
    <div className="flex min-h-screen bg-background">
      {/* Desktop Sidebar */}
      <aside className="fixed left-0 top-0 z-40 h-full w-64 border-r bg-white hidden lg:flex flex-col">
        <div className="p-6 border-b">
          <Link href="/" className="flex items-center space-x-2 text-primary">
            <ShieldCheck className="h-7 w-7" />
            <span className="text-xl font-black tracking-tighter">DeskDistrict</span>
          </Link>
        </div>
        <nav className="flex-1 space-y-2 p-4 pt-6">
          <NavLinks />
        </nav>
        <div className="p-4 border-t space-y-1">
          <Link href="/dashboard/settings" className="flex items-center gap-3 px-3 py-2 text-sm font-bold text-slate-500 hover:bg-slate-50 hover:text-primary rounded-xl transition-all">
            <Settings className="h-5 w-5" />
            Settings
          </Link>
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2 text-sm font-bold text-destructive hover:bg-destructive/5 rounded-xl transition-all text-left"
          >
            <LogOut className="h-5 w-5" />
            Log Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 lg:ml-64 flex flex-col min-h-screen">
        {/* Top Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b bg-white/80 backdrop-blur-md px-4 lg:px-8">
          <div className="flex items-center gap-4">
            {/* Mobile Menu Trigger */}
            <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="lg:hidden shrink-0 rounded-full hover:bg-slate-100">
                  <Menu className="h-6 w-6 text-slate-600" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[280px] p-0 border-none">
                <div className="flex flex-col h-full bg-white">
                  <SheetHeader className="p-6 border-b">
                    <SheetTitle className="text-left">
                      <Link href="/" className="flex items-center space-x-2 text-primary" onClick={() => setIsMobileMenuOpen(false)}>
                        <ShieldCheck className="h-7 w-7" />
                        <span className="text-xl font-black tracking-tighter">DeskDistrict</span>
                      </Link>
                    </SheetTitle>
                  </SheetHeader>
                  <nav className="flex-1 p-4 pt-6 space-y-2">
                    <NavLinks onClick={() => setIsMobileMenuOpen(false)} />
                  </nav>
                  <div className="p-4 border-t space-y-2">
                    <Link 
                      href="/dashboard/settings" 
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="flex items-center gap-3 px-3 py-2.5 text-sm font-bold text-slate-500 hover:bg-slate-50 rounded-xl transition-all"
                    >
                      <Settings className="h-5 w-5" />
                      Settings
                    </Link>
                    <button 
                      onClick={() => {
                        setIsMobileMenuOpen(false);
                        handleLogout();
                      }}
                      className="w-full flex items-center gap-3 px-3 py-2.5 text-sm font-bold text-destructive hover:bg-destructive/5 rounded-xl transition-all text-left"
                    >
                      <LogOut className="h-5 w-5" />
                      Log Out
                    </button>
                  </div>
                </div>
              </SheetContent>
            </Sheet>

            <div className="relative hidden md:flex items-center w-64 lg:w-96">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                type="search"
                placeholder="Search..."
                className="pl-9 bg-slate-50 border-none rounded-xl h-10 w-full focus-visible:ring-primary/20"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            <Button variant="ghost" size="icon" className="relative rounded-full hover:bg-slate-100">
              <Bell className="h-5 w-5 text-slate-500" />
              <span className="absolute top-2.5 right-2.5 flex h-2 w-2 rounded-full bg-primary shadow-sm ring-2 ring-white"></span>
            </Button>
            
            <div className="flex items-center gap-3 border-l pl-4">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-bold text-slate-900 leading-none">{userName}</p>
                <p className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-wider">{role}</p>
              </div>
              <Avatar className="h-9 w-9 rounded-xl border-2 border-slate-100">
                <AvatarImage src={`https://picsum.photos/seed/${userName}/100/100`} />
                <AvatarFallback className="bg-primary/10 text-primary font-bold">{userName.substring(0, 2).toUpperCase()}</AvatarFallback>
              </Avatar>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </div>
      </main>
    </div>
  )
}