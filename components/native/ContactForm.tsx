"use client";

// The contact form (platform contract): posts JSON to the site's own Worker at
// /api/_site/contact, which validates, rate-limits and stores the message in
// D1 (shipsite_contact_messages). Every state lands in the status line
// (data-shipsite-status): sending, stored, invalid fields, rate-limited,
// network error.

import { useState, type FormEvent } from "react";
import type { UiStrings } from "@/lib/ui-strings";

type ContactStrings = UiStrings["contact"];
type FieldName = "name" | "email" | "topic" | "message";
type FieldErrors = Partial<Record<FieldName, string>>;

const FIELD_NAMES: FieldName[] = ["name", "email", "topic", "message"];

export function ContactForm({ strings }: { strings: ContactStrings }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState("correction");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState("");
  const [sending, setSending] = useState(false);

  function validate(values: { name: string; email: string; topic: string; message: string }): FieldErrors {
    const next: FieldErrors = {};
    if (values.name.length > 100) next.name = strings.nameTooLong;
    if (!values.email.trim()) next.email = strings.required;
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) next.email = strings.emailInvalid;
    else if (values.email.length > 200) next.email = strings.emailInvalid;
    if (!values.topic) next.topic = strings.required;
    if (!values.message.trim()) next.message = strings.required;
    else if (values.message.length > 4000) next.message = strings.messageTooLong;
    return next;
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = { name, email, topic, message };
    const local = validate(values);
    setErrors(local);
    if (FIELD_NAMES.some((field) => local[field])) {
      setStatus(strings.invalidFields);
      return;
    }
    setSending(true);
    setStatus(strings.sending);
    try {
      const response = await fetch("/api/_site/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(values),
      });
      if (response.status === 202) {
        setStatus(strings.successTemplate.replace("{email}", email.trim()));
        form.reset();
        setName("");
        setEmail("");
        setTopic("correction");
        setMessage("");
        setErrors({});
      } else if (response.status === 400) {
        const payload = (await response.json().catch(() => null)) as { fields?: Record<string, string> } | null;
        const serverFields = payload?.fields ?? {};
        const next: FieldErrors = {};
        for (const field of FIELD_NAMES) {
          next[field] = typeof serverFields[field] === "string" ? serverFields[field] : local[field];
        }
        setErrors(next);
        setStatus(strings.invalidFields);
      } else if (response.status === 429) {
        setStatus(strings.rateLimited);
      } else {
        setStatus(strings.sendError);
      }
    } catch {
      setStatus(strings.sendError);
    } finally {
      setSending(false);
    }
  }

  return (
    <form className="form-card" data-shipsite-contact onSubmit={onSubmit} noValidate>
      <div className="field">
        <label htmlFor="contact-name">{strings.nameLabel}</label>
        <input
          id="contact-name"
          name="name"
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          aria-invalid={errors.name ? true : undefined}
          aria-describedby={errors.name ? "contact-name-error" : undefined}
        />
        <p className="hint-sm">{strings.nameHint}</p>
        {errors.name ? (
          <p className="field-error" id="contact-name-error">
            {errors.name}
          </p>
        ) : null}
      </div>

      <div className="field">
        <label htmlFor="contact-email">{strings.emailLabel}</label>
        <input
          id="contact-email"
          name="email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={errors.email ? "contact-email-error" : undefined}
        />
        <p className="hint-sm">{strings.emailHint}</p>
        {errors.email ? (
          <p className="field-error" id="contact-email-error">
            {errors.email}
          </p>
        ) : null}
      </div>

      <div className="field">
        <label htmlFor="contact-topic">{strings.topicLabel}</label>
        <select id="contact-topic" name="topic" value={topic} onChange={(event) => setTopic(event.target.value)}>
          <option value="correction">{strings.topicCorrection}</option>
          <option value="question">{strings.topicQuestion}</option>
          <option value="privacy">{strings.topicPrivacy}</option>
        </select>
      </div>

      <div className="field">
        <label htmlFor="contact-message">{strings.messageLabel}</label>
        <textarea
          id="contact-message"
          name="message"
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          aria-invalid={errors.message ? true : undefined}
          aria-describedby={errors.message ? "contact-message-error" : undefined}
        />
        <p className="hint-sm">{strings.messageHint}</p>
        {errors.message ? (
          <p className="field-error" id="contact-message-error">
            {errors.message}
          </p>
        ) : null}
      </div>

      <button className="btn btn-primary btn-wide" type="submit" disabled={sending}>
        {sending ? strings.sending : strings.send}
      </button>
      <p className="form-status" data-shipsite-status role="status" aria-live="polite">
        {status}
      </p>
    </form>
  );
}
