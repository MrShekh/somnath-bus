"use client"

import { useState, useEffect, useRef } from "react"
import { Play, X, ArrowRight, ArrowLeft, Check, HelpCircle } from "lucide-react"

interface TourStep {
  target: string
  title: string
  content: string
  position: "bottom" | "top" | "left" | "right" | "center"
}

export function OnboardingTour() {
  const [isOpen, setIsOpen] = useState(false)
  const [currentStep, setCurrentStep] = useState(0)
  const [coords, setCoords] = useState<{ top: number; left: number; width: number; height: number } | null>(null)
  const popoverRef = useRef<HTMLDivElement>(null)

  const steps: TourStep[] = [
    {
      target: "body",
      title: "Welcome to StreamlineBus! 🚌",
      content: "Let's take a quick 1-minute tour to show you around your new agency dashboard and receipt printing system.",
      position: "center"
    },
    {
      target: "#tour-sidebar",
      title: "Navigation Control Hub",
      content: "Easily jump between the Live Dashboard, Counter Booking page, Route Manager, and Bus Fleet settings here.",
      position: "right"
    },
    {
      target: "#tour-stats",
      title: "Real-time Operations",
      content: "Monitor revenue, sold tickets, and operational fleet updates live. Data stays fresh for rapid agency dispatching.",
      position: "bottom"
    },
    {
      target: "#tour-bookings",
      title: "Active Bookings & Live Filters",
      content: "Review passenger manifests. Use the calendar input to search and filter bookings for any specific operational date.",
      position: "top"
    },
    {
      target: "#tour-ticket-btn",
      title: "Thermal Reprint & Eye Preview",
      content: "Click the 'Ticket' button on any passenger row to pop up a receipt preview. Ideal for quick 58mm printer vouchers!",
      position: "left"
    }
  ]

  // Auto-start tour on first time visit
  useEffect(() => {
    const hasSeenTour = localStorage.getItem("has_seen_agency_tour")
    if (!hasSeenTour) {
      // Small timeout to allow page layout to settle
      const timer = setTimeout(() => setIsOpen(true), 1200)
      return () => clearTimeout(timer)
    }
  }, [])

  // Track position of the active target
  useEffect(() => {
    if (!isOpen) {
      setCoords(null)
      return
    }

    const updatePosition = () => {
      const step = steps[currentStep]
      if (step.position === "center" || step.target === "body") {
        setCoords(null)
        return
      }

      const element = document.querySelector(step.target)
      if (element) {
        // Scroll target into view gently
        element.scrollIntoView({ behavior: "smooth", block: "center" })
        const rect = element.getBoundingClientRect()
        setCoords({
          top: rect.top + window.scrollY,
          left: rect.left + window.scrollX,
          width: rect.width,
          height: rect.height
        })
      } else {
        // Fallback to center if element not found
        setCoords(null)
      }
    }

    updatePosition()
    window.addEventListener("resize", updatePosition)
    window.addEventListener("scroll", updatePosition)

    return () => {
      window.removeEventListener("resize", updatePosition)
      window.removeEventListener("scroll", updatePosition)
    }
  }, [isOpen, currentStep])

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(prev => prev + 1)
    } else {
      handleComplete()
    }
  }

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1)
    }
  }

  const handleSkip = () => {
    handleComplete()
  }

  const handleComplete = () => {
    setIsOpen(false)
    setCurrentStep(0)
    localStorage.setItem("has_seen_agency_tour", "true")
  }

  const handleStartTour = () => {
    setIsOpen(true)
    setCurrentStep(0)
  }

  if (!isOpen) {
    return (
      <button
        onClick={handleStartTour}
        className="fixed bottom-6 right-6 z-40 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300 hover:text-indigo-600 dark:hover:text-indigo-400 p-3 rounded-full shadow-lg transition-all duration-300 hover:scale-105 flex items-center gap-2 group cursor-pointer"
        title="Start Guide Tour"
      >
        <HelpCircle className="w-5 h-5 text-indigo-500 animate-pulse" />
        <span className="text-xs font-semibold max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-500 ease-in-out whitespace-nowrap">
          Quick Guide Tour
        </span>
      </button>
    )
  }

  const step = steps[currentStep]

  // Calculate Popover Position relative to target coords
  let popoverStyle: React.CSSProperties = {
    position: "fixed",
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    zIndex: 100
  }

  if (coords) {
    const padding = 12
    const gap = 16
    const screenPadding = 20

    if (step.position === "bottom") {
      popoverStyle = {
        position: "absolute",
        top: `${coords.top + coords.height + gap}px`,
        left: `${Math.max(screenPadding, Math.min(window.innerWidth - 380 - screenPadding, coords.left + coords.width / 2 - 190))}px`,
        zIndex: 100
      }
    } else if (step.position === "top") {
      popoverStyle = {
        position: "absolute",
        top: `${coords.top - gap}px`,
        transform: "translateY(-100%)",
        left: `${Math.max(screenPadding, Math.min(window.innerWidth - 380 - screenPadding, coords.left + coords.width / 2 - 190))}px`,
        zIndex: 100
      }
    } else if (step.position === "right") {
      popoverStyle = {
        position: "absolute",
        top: `${coords.top + coords.height / 2}px`,
        transform: "translateY(-50%)",
        left: `${coords.left + coords.width + gap}px`,
        zIndex: 100
      }
    } else if (step.position === "left") {
      popoverStyle = {
        position: "absolute",
        top: `${coords.top + coords.height / 2}px`,
        transform: "translateY(-50%)",
        left: `${coords.left - 380 - gap}px`,
        zIndex: 100
      }
    }
  }

  return (
    <div className="fixed inset-0 z-50 pointer-events-none">
      {/* SVG Spotlight Focus Mask */}
      <svg className="absolute inset-0 w-full h-full pointer-events-auto" style={{ zIndex: 90 }}>
        <defs>
          <mask id="spotlight-mask">
            {/* White covers entire screen (blocks backdrop) */}
            <rect width="100%" height="100%" fill="white" />
            {/* Black cutout (transparent spotlight hole) */}
            {coords && (
              <rect
                x={coords.left - 8}
                y={coords.top - 8 - window.scrollY}
                width={coords.width + 16}
                height={coords.height + 16}
                rx={8}
                fill="black"
              />
            )}
          </mask>
        </defs>
        {/* Dark overlay backdrop matching the mask */}
        <rect
          width="100%"
          height="100%"
          fill="rgba(0, 0, 0, 0.5)"
          mask="url(#spotlight-mask)"
          className="transition-all duration-300"
        />
      </svg>

      {/* Tour Dialogue Box */}
      <div
        ref={popoverRef}
        style={popoverStyle}
        className="w-[380px] bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-6 shadow-2xl pointer-events-auto transition-all duration-300 flex flex-col gap-4"
      >
        <div className="flex justify-between items-start">
          <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-semibold text-xs uppercase tracking-wider">
            <span>Guide Tour</span>
            <span>•</span>
            <span>{currentStep + 1} of {steps.length}</span>
          </div>
          <button
            onClick={handleSkip}
            className="text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200 transition-colors p-0.5 rounded-full hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div>
          <h3 className="text-base font-bold text-neutral-900 dark:text-neutral-100">
            {step.title}
          </h3>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-2 leading-relaxed">
            {step.content}
          </p>
        </div>

        <div className="flex items-center justify-between mt-2 pt-2 border-t border-neutral-100 dark:border-neutral-800">
          <button
            onClick={handleSkip}
            className="text-xs text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200 font-medium transition-colors cursor-pointer"
          >
            Skip Guide
          </button>
          
          <div className="flex gap-2">
            {currentStep > 0 && (
              <button
                onClick={handleBack}
                className="flex items-center gap-1 text-xs border border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300 bg-transparent hover:bg-neutral-50 dark:hover:bg-neutral-800 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back
              </button>
            )}
            
            <button
              onClick={handleNext}
              className="flex items-center gap-1 text-xs bg-indigo-600 hover:bg-indigo-700 text-white font-medium px-4 py-1.5 rounded-lg transition-colors cursor-pointer shadow-sm"
            >
              {currentStep === steps.length - 1 ? (
                <>Finish <Check className="w-3.5 h-3.5" /></>
              ) : (
                <>Next <ArrowRight className="w-3.5 h-3.5" /></>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
