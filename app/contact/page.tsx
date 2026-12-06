import React from "react";
import type { Metadata } from "next";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { buildWhatsAppUrl, formatPhoneHref } from "@/config/brand";
import { getWebsiteSettings, listPublicProperties } from "@/lib/db/repository";
import { EnquiryForm } from "@/components/forms/EnquiryForm";
import { SiteVisitForm } from "@/components/forms/SiteVisitForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact & Schedule a Site Visit",
  description:
    "Connect with AK Groups & Finance in Sri Nagar, Gajuwaka, Visakhapatnam for property enquiries, marketing assistance, or guided site visits.",
};

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const service = typeof sp.service === "string" ? sp.service : "general_enquiry";
  const topic = typeof sp.topic === "string" ? sp.topic : "";

  const [settings, propertiesResult] = await Promise.all([
    getWebsiteSettings(),
    listPublicProperties({ pageSize: 20 }),
  ]);

  const formType =
    service === "marketing_assistance"
      ? "marketing_assistance"
      : service === "home_loan"
        ? "home_loan"
        : service === "callback"
          ? "callback"
          : "general_enquiry";

  const propertyOptions = propertiesResult.items.map((p) => ({
    id: p.id,
    property_code: p.property_code,
    title_en: p.title_en,
  }));

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10 lg:py-16 space-y-12">
      <div className="border-b border-[#123C32]/12 pb-6 space-y-2">
        <p className="font-ui text-xs uppercase tracking-[0.2em] text-[#123C32] font-semibold">
          Get in Touch
        </p>
        <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#14251F]">
          Speak With Our Visakhapatnam Desk
        </h1>
        <p className="text-sm text-[#68766F] max-w-2xl">
          Reach us by phone, WhatsApp, or in person at Sri Nagar, Gajuwaka, or submit an enquiry or site visit request below.
        </p>
      </div>

      {/* Contact Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white border border-[#123C32]/12 rounded-2xl p-6 space-y-2">
          <MapPin className="w-5 h-5 text-[#D9F36B]" />
          <h2 className="font-editorial text-2xl font-semibold">Office Address</h2>
          <p className="text-sm text-[#68766F]">{settings.office_address}</p>
        </div>
        <div className="bg-white border border-[#123C32]/12 rounded-2xl p-6 space-y-2">
          <Phone className="w-5 h-5 text-[#D9F36B]" />
          <h2 className="font-editorial text-2xl font-semibold">Phone &amp; WhatsApp</h2>
          <p className="text-sm font-ui">
            <a href={formatPhoneHref(settings.contact_phone)} className="text-[#123C32] font-semibold hover:underline">
              {settings.contact_phone}
            </a>
          </p>
          <a
            href={buildWhatsAppUrl({ phone: settings.whatsapp_number, brandName: settings.brand_name })}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-ui font-semibold text-[#123C32] hover:underline"
          >
            <MessageCircle className="w-3.5 h-3.5 text-[#D9F36B]" />
            Open WhatsApp Click-to-Chat
          </a>
        </div>
        <div className="bg-white border border-[#123C32]/12 rounded-2xl p-6 space-y-2">
          <Mail className="w-5 h-5 text-[#D9F36B]" />
          <h2 className="font-editorial text-2xl font-semibold">Email</h2>
          <p className="text-sm font-ui">
            <a href={`mailto:${settings.contact_email}`} className="text-[#123C32] font-semibold hover:underline">
              {settings.contact_email}
            </a>
          </p>
        </div>
      </div>

      {/* Forms Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white border border-[#123C32]/15 rounded-2xl p-6 sm:p-8">
          <EnquiryForm
            formType={formType}
            defaultMessage={topic ? `Enquiring about: ${topic}` : ""}
            heading={
              formType === "marketing_assistance"
                ? "Request Property Marketing Assistance"
                : "Send a General or Callback Enquiry"
            }
            subheading="Choose your preferred contact method and language (English or Telugu)."
          />
        </div>

        <div
          id="site-visit-form"
          className="bg-white border border-[#123C32]/15 rounded-2xl p-6 sm:p-8 space-y-4 scroll-mt-24"
        >
          <div>
            <h3 className="font-editorial text-2xl font-semibold text-[#14251F]">
              Schedule a Guided Site Visit
            </h3>
            <p className="text-sm text-[#68766F] mt-1">
              Select a date and time slot. Requests remain pending until confirmed by our advisory team.
            </p>
          </div>
          <SiteVisitForm availableProperties={propertyOptions} />
        </div>
      </div>
    </div>
  );
}
