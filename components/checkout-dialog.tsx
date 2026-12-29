"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"

interface CheckoutDialogProps {
  serviceId: string
  serviceType: "pricing" | "company_service"
  serviceName: string
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CheckoutDialog({ serviceName, open, onOpenChange }: CheckoutDialogProps) {
  return <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="max-w-lg">
      <DialogHeader><DialogTitle>Request {serviceName}</DialogTitle><DialogDescription>Contact me to confirm availability, pricing and an invoice.</DialogDescription></DialogHeader>
      <a href="/#contact" onClick={() => onOpenChange(false)} className="inline-flex min-h-12 items-center justify-center rounded-lg bg-foreground px-5 text-background font-medium">Request a quote</a>
    </DialogContent>
  </Dialog>
}
