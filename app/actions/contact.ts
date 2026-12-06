"use server";

import { Resend } from "resend";
import { site } from "@/content/site";
import { fieldErrors, readForm, type ContactState } from "@/lib/contact";
import { contactSchema } from "@/lib/contact-schema";

/** Honeypot field name: invisible to people, irresistible to bots. */
const HONEYPOT = "company_website";

export async function sendContact(_prev: ContactState, formData: FormData): Promise<ContactState> {
  // Bots fill every field. Pretend it worked so they don't retry.
  if (String(formData.get(HONEYPOT) ?? "").trim() !== "") {
    return { status: "success" };
  }

  const values = readForm(formData);
  const parsed = contactSchema.safeParse(values);
  if (!parsed.success) {
    return { status: "error", errors: fieldErrors(parsed.error), values };
  }

  const { name, email, topic, message } = parsed.data;
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;

  if (!apiKey || !to) {
    // Local dev / unconfigured deploys: log instead of sending so the form still works.
    console.info("[contact] RESEND_API_KEY or CONTACT_TO_EMAIL not set; logging submission instead.", {
      name,
      email,
      topic,
      message,
    });
    return { status: "success" };
  }

  try {
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      // Resend's shared sender works without domain setup; set CONTACT_FROM_EMAIL once your domain is verified.
      from: process.env.CONTACT_FROM_EMAIL || `${site.name} Portfolio <onboarding@resend.dev>`,
      to: [to],
      replyTo: email,
      subject: `${topic}: new message from ${name}`,
      text: [`Name: ${name}`, `Email: ${email}`, `Topic: ${topic}`, "", message].join("\n"),
    });
    if (error) throw new Error(error.message);
    return { status: "success" };
  } catch (err) {
    console.error("[contact] Failed to send via Resend:", err);
    return {
      status: "error",
      message: `Something went wrong sending that. Please email me directly at ${site.email}.`,
      values,
    };
  }
}
