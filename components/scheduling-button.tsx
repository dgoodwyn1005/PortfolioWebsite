"use client"

import { Calendar } from "lucide-react"
import { Button } from "@/components/ui/button"

interface SchedulingButtonProps {
  url: string
  buttonText?: string
  className?: string
}

export function SchedulingButton({ url, buttonText = "Schedule a Call", className = "" }: SchedulingButtonProps) {

  return (
    <Button asChild variant="outline" className={`min-h-12 ${className}`}>
      <a href={url} target="_blank" rel="noopener noreferrer">
      <Calendar className="mr-2 h-4 w-4" />
      {buttonText}
      </a>
    </Button>
  )
}
