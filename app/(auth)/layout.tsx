import type { ReactNode } from "react"
import { Briefcase, Users, TrendingUp, Shield, Sparkles, ArrowRight } from "lucide-react"
import Link from "next/link"
import { ScrollArea } from "@/components/ui/scroll-area"

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-screen overflow-hidden">
      {/* Left Side - Branding & Features (Hidden on mobile, scrollable) */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-gradient-to-br from-primary via-primary/95 to-primary/90 overflow-hidden">
        {/* Background decorative elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-white/10 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-white/5 rounded-full blur-3xl"></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-white/5 rounded-full blur-3xl"></div>
          
          {/* Grid pattern overlay */}
          <div 
            className="absolute inset-0 opacity-[0.02]" 
            style={{
              backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
              backgroundSize: '50px 50px'
            }}
          ></div>
        </div>

        {/* Scrollable Content */}
        <ScrollArea className="w-full h-full">
          <div className="relative z-10 flex flex-col min-h-full p-8">
            {/* Logo/Brand */}
            <div className="mb-8">
              <Link 
                href="/" 
                className="inline-flex items-center gap-2.5 group transition-transform hover:scale-105"
              >
                <div className="p-2 rounded-lg bg-white/20 backdrop-blur-sm border border-white/20 shadow-lg group-hover:bg-white/30 transition-colors">
                  <Briefcase className="h-5 w-5 text-white" />
                </div>
                <span className="text-xl font-bold text-white tracking-tight">UI Career Hub</span>
              </Link>
            </div>

            {/* Main Content */}
            <div className="space-y-6 max-w-lg mb-8">
              <div className="space-y-3">
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/20 backdrop-blur-sm border border-white/20 text-white/90 text-xs font-medium">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Your Career Journey Starts Here</span>
                </div>
                
                <h2 className="text-3xl font-bold tracking-tight text-white leading-tight">
                  Connect Students with{" "}
                  <span className="relative inline-block">
                    <span className="relative z-10">Opportunities</span>
                    <span className="absolute bottom-1.5 left-0 right-0 h-2 bg-white/30 -z-0"></span>
                  </span>
                </h2>
                
                <p className="text-sm text-white/90 leading-relaxed">
                  A platform designed to connect University of Ibadan students with job opportunities
                  from the alumni community, helping you discover careers and advance your professional journey.
                </p>
              </div>

              {/* Feature Cards */}
              <div className="grid grid-cols-1 gap-3">
                <div className="group relative p-4 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 hover:bg-white/15 transition-all duration-300 hover:shadow-lg hover:scale-[1.01]">
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-lg bg-white/20 border border-white/30 group-hover:bg-white/30 transition-colors shrink-0">
                      <Briefcase className="h-4 w-4 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-0.5">
                        <h3 className="font-semibold text-white text-sm">Job Discovery</h3>
                        <ArrowRight className="h-3.5 w-3.5 text-white/60 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
                      </div>
                      <p className="text-xs text-white/80 leading-relaxed">
                        Browse curated job opportunities tailored to your skills and interests.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="group relative p-4 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 hover:bg-white/15 transition-all duration-300 hover:shadow-lg hover:scale-[1.01]">
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-lg bg-white/20 border border-white/30 group-hover:bg-white/30 transition-colors shrink-0">
                      <Users className="h-4 w-4 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-0.5">
                        <h3 className="font-semibold text-white text-sm">Alumni Community</h3>
                        <ArrowRight className="h-3.5 w-3.5 text-white/60 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
                      </div>
                      <p className="text-xs text-white/80 leading-relaxed">
                        Access opportunities posted by alumni employers and build your professional network.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="group relative p-4 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 hover:bg-white/15 transition-all duration-300 hover:shadow-lg hover:scale-[1.01]">
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-lg bg-white/20 border border-white/30 group-hover:bg-white/30 transition-colors shrink-0">
                      <TrendingUp className="h-4 w-4 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-0.5">
                        <h3 className="font-semibold text-white text-sm">Career Growth</h3>
                        <ArrowRight className="h-3.5 w-3.5 text-white/60 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
                      </div>
                      <p className="text-xs text-white/80 leading-relaxed">
                        Track applications and manage your career journey in one place.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="group relative p-4 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 hover:bg-white/15 transition-all duration-300 hover:shadow-lg hover:scale-[1.01]">
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-lg bg-white/20 border border-white/30 group-hover:bg-white/30 transition-colors shrink-0">
                      <Shield className="h-4 w-4 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-0.5">
                        <h3 className="font-semibold text-white text-sm">Secure Platform</h3>
                        <ArrowRight className="h-3.5 w-3.5 text-white/60 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
                      </div>
                      <p className="text-xs text-white/80 leading-relaxed">
                        Your data is protected with enterprise-grade security.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="mt-auto pt-8 flex items-center justify-between text-xs text-white/70">
              <p>© {new Date().getFullYear()} UI Career Hub. All rights reserved.</p>
              <div className="flex items-center gap-1">
                <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse"></div>
                <span className="text-xs">All systems operational</span>
              </div>
            </div>
          </div>
        </ScrollArea>
      </div>

      {/* Right Side - Form (Full width on mobile, half on desktop, scrollable) */}
      <ScrollArea className="w-full lg:w-1/2">
        <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-12">
          {/* Mobile Branding (Visible only on mobile) */}
          <div className="lg:hidden mb-8 w-full max-w-md">
            <Link href="/" className="inline-flex items-center gap-2 text-xl font-bold text-foreground mb-2">
              <Briefcase className="h-6 w-6" />
              <span>UI Career Hub</span>
            </Link>
            <p className="text-sm text-muted-foreground">
              Connect with opportunities and advance your career
            </p>
          </div>

          <div className="w-full max-w-md">{children}</div>
        </div>
      </ScrollArea>
    </div>
  )
}

