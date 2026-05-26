
"use client"

import { CheckCircle2, Circle, Clock, AlertCircle } from "lucide-react"
import { cn } from "@/lib/utils"

interface Step {
  id: string
  label: string
  description: string
  status: 'completed' | 'current' | 'upcoming' | 'error'
  timestamp?: string
}

interface LifecycleTrackerProps {
  steps: Step[]
}

export function LifecycleTracker({ steps }: LifecycleTrackerProps) {
  return (
    <div className="relative space-y-8 before:absolute before:inset-0 before:ml-5 before:-translate-x-px before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-200 before:to-transparent">
      {steps.map((step, index) => (
        <div key={step.id} className="relative flex items-start group">
          <div className="absolute left-0 flex items-center justify-center">
            <div className={cn(
              "z-10 flex h-10 w-10 items-center justify-center rounded-full border-2 bg-white transition-all duration-300",
              step.status === 'completed' && "border-primary bg-primary text-white scale-110",
              step.status === 'current' && "border-primary text-primary animate-pulse",
              step.status === 'upcoming' && "border-slate-200 text-slate-300",
              step.status === 'error' && "border-destructive text-destructive"
            )}>
              {step.status === 'completed' ? (
                <CheckCircle2 className="h-6 w-6" />
              ) : step.status === 'current' ? (
                <Clock className="h-5 w-5" />
              ) : step.status === 'error' ? (
                <AlertCircle className="h-5 w-5" />
              ) : (
                <Circle className="h-5 w-5" />
              )}
            </div>
          </div>
          <div className="ml-14 flex-1 pt-1">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-1">
              <h4 className={cn(
                "font-bold text-lg transition-colors",
                step.status === 'current' ? "text-primary" : "text-slate-900",
                step.status === 'upcoming' && "text-slate-400"
              )}>
                {step.label}
              </h4>
              {step.timestamp && (
                <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2 py-1 rounded-md">
                  {step.timestamp}
                </span>
              )}
            </div>
            <p className={cn(
              "text-sm leading-relaxed",
              step.status === 'upcoming' ? "text-slate-400" : "text-slate-600"
            )}>
              {step.description}
            </p>
          </div>
        </div>
      ))}
    </div>
  )
}
