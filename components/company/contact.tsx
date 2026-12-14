"use client"

import { useReducedMotion } from "@/lib/use-reduced-motion"

import {
  motion,
} from "framer-motion"

import {
  Mail,
  Phone,
} from "lucide-react"

import {
  ContactForm,
} from "@/components/contact-form"
import {
  SchedulingButton,
} from "@/components/scheduling-button"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"

interface FAQ {
  id: string
  question: string
  answer: string
}

interface Company {
  name: string
  slug: string
  contact_email: string
  contact_phone: string
  primary_color: string
  calendly_url?: string
  scheduling_url?: string
}

export function CompanyContact({
  company,
  faqs,
}: {
  company: Company
  faqs: FAQ[]
}) {
  const reduceMotion = useReducedMotion()
  const schedulingUrl =
    company.scheduling_url ||
    company.calendly_url

  const isWynora =
    company.slug === "wynora"

  const heading = isWynora
    ? "Request a Booking"
    : "Start a Project"

  const description = isWynora
    ? "Tell me what you need and I’ll review the event, timing, and service before following up."
    : "Tell me what you want to build. A short description is enough to start."

  return (
    <section
      id="contact"
      className="scroll-mt-20 bg-muted/30 py-12 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{
            opacity: 1,
            y: 0,
          }}
          viewport={{
            once: true,
          }}
          className="mb-8 text-center sm:mb-12"
        >
          <h2 className="mb-4 text-3xl font-bold text-foreground md:text-4xl">
            {heading}
          </h2>

          <p className="mx-auto max-w-2xl text-muted-foreground">
            {description}
          </p>

          {schedulingUrl && (
            <div className="mt-6">
              <SchedulingButton
                url={schedulingUrl}
                buttonText={
                  isWynora
                    ? "Schedule a Conversation"
                    : "Schedule a Consultation"
                }
              />
            </div>
          )}
        </motion.div>

        <div className="grid gap-12 lg:grid-cols-2">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{
              opacity: 1,
              y: 0,
            }}
            viewport={{
              once: true,
            }}
            className="min-w-0 rounded-2xl border border-border bg-card p-4 sm:p-8"
          >
            <h3 className="mb-2 text-xl font-semibold text-foreground">
              {isWynora
                ? "Tell me about the booking"
                : "Tell me about the project"}
            </h3>

            <p className="mb-6 text-sm leading-relaxed text-muted-foreground">
              I only need the essentials
              for the first message. We
              can work through the
              details after I review it.
            </p>

            <ContactForm
              companySlug={
                company.slug
              }
              submissionType="quote"
              buttonText={
                isWynora
                  ? "Request Booking"
                  : "Request Quote"
              }
              mode={
                isWynora
                  ? "music"
                  : "build"
              }
            />

            <div className="mt-8 space-y-4 border-t border-border pt-8">
              {company.contact_email && (
                <a
                  href={`mailto:${company.contact_email}`}
                  className="flex min-w-0 break-all items-center gap-3 text-muted-foreground transition-colors hover:text-foreground"
                >
                  <Mail
                    className="h-5 w-5"
                    style={{
                      color:
                        company.primary_color,
                    }}
                  />

                  {
                    company.contact_email
                  }
                </a>
              )}

              {company.contact_phone && (
                <a
                  href={`tel:${company.contact_phone}`}
                  className="flex min-w-0 break-all items-center gap-3 text-muted-foreground transition-colors hover:text-foreground"
                >
                  <Phone
                    className="h-5 w-5"
                    style={{
                      color:
                        company.primary_color,
                    }}
                  />

                  {
                    company.contact_phone
                  }
                </a>
              )}
            </div>
          </motion.div>

          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{
              opacity: 1,
              y: 0,
            }}
            viewport={{
              once: true,
            }}
          >
            <div className="mb-8 rounded-2xl border border-border bg-card p-5 sm:p-7">
              <h3 className="text-xl font-semibold">What happens next?</h3>
              <ol className="mt-5 space-y-4 text-sm leading-relaxed text-muted-foreground">
                {(isWynora ? ["Share the event, date and location.", "I review availability and your musical needs.", "We agree on the details and quote before confirming."] : ["Describe the problem or project.", "I review the scope and discuss requirements.", "We agree on a proposal before work begins."]).map((step, index) => <li key={step} className="flex gap-3"><span className="font-mono text-xs font-medium text-foreground">0{index + 1}</span><span>{step}</span></li>)}
              </ol>
              <p className="mt-5 border-t border-border pt-4 text-xs text-muted-foreground">An inquiry is not a confirmed booking or a payment.</p>
            </div>
            <h3 className="mb-6 text-xl font-semibold text-foreground">
              Frequently Asked
              Questions
            </h3>

            {faqs.length > 0 ? (
              <Accordion
                type="single"
                collapsible
                className="space-y-4"
              >
                {faqs.map(
                  (faq) => (
                    <AccordionItem
                      key={faq.id}
                      value={faq.id}
                      className="rounded-xl border border-border px-4"
                    >
                      <AccordionTrigger className="text-left">
                        {
                          faq.question
                        }
                      </AccordionTrigger>

                      <AccordionContent className="text-muted-foreground">
                        {
                          faq.answer
                        }
                      </AccordionContent>
                    </AccordionItem>
                  ),
                )}
              </Accordion>
            ) : (
              <div className="rounded-2xl border border-border bg-card p-8">
                <p className="text-muted-foreground">
                  Have a question that
                  is not covered here?
                  Send it with your
                  inquiry and I’ll
                  address it when I
                  follow up.
                </p>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  )
}
