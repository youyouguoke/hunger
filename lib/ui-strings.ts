// Words the site's own code writes for a visitor: labels, states, errors and
// aria-labels for the chrome and the client tools. Approved copy lives in
// content/*.json and renders verbatim; this file only carries chrome and tool
// surface wording. uiStringsFor(language) hands them to client components as
// props — a client component never imports lib/site-config.

export type UiStrings = typeof en;

const en = {
  skipToContent: "Skip to content",
  navAria: "Main navigation",
  menuOpen: "Menu",
  menuClose: "Close",
  ledger: {
    stampTemplate: "LAST CHECKED · {date}",
    searchLabel: "Search a fact",
    searchPlaceholder: "Try “wipe”, “RAM” or “maps”",
    hint: "Press “/” anywhere on the page to jump to this search — synonyms match too, so “specs” finds the RAM row. Nothing leaves your browser.",
    emptyQuery: "Enter a search term first — try “wipe”, “RAM” or “maps” — and the table filters on this page. Nothing is filtered yet.",
    bareRunNote: "The search ran with no terms, so every fact is shown. Type a term above to narrow the list.",
    countTemplate: "{shown} of {total} rows shown",
    noMatchTemplate: "No row matches that search — clear the box to see all {total} facts again.",
    clearSearch: "Clear search",
    validation: "Keep the search under 60 characters",
    verified: "Verified",
    unconfirmed: "Unconfirmed",
    expired: "Expired",
    sourceFallback: "Official source",
    caption: "Verified HUNGER launch facts, each with its source and the date we checked it",
    copyResults: "Copy results",
    copied: "Copied",
    copyFailed: "Copy failed",
  },
  returnPath: {
    ariaLabel: "Welcome back",
    greeting: "Welcome back — the guide is where you left it.",
    linkTemplate: "Back to {tool}",
  },
  galleryTitle: "Official captures",
  galleryLede: "The first row comes from the official Steam store page; the second shows the period atmosphere the game draws on. Captions say which is which.",
  faqTitle: "Questions readers ask",
  contact: {
    nameLabel: "Name",
    nameHint: "Optional — add it only if you would like a personal reply.",
    emailLabel: "Email",
    emailHint: "We use it only to reply to this message.",
    topicLabel: "What is this about?",
    topicCorrection: "Report a wrong fact",
    topicQuestion: "A question about the guide",
    topicPrivacy: "Privacy request",
    messageLabel: "Message",
    messageHint: "For fact reports: quote the fact, the page you saw it on, and your source.",
    send: "Send the message",
    sending: "Sending…",
    successTemplate: "Thank you — your message is saved. We read every report and reply to {email}.",
    sendError: "The message could not be sent right now. Please try again in a moment.",
    rateLimited: "You have sent several messages recently. Please wait about ten minutes and try again.",
    invalidFields: "Please check the highlighted fields and send it again.",
    required: "This field is required.",
    emailInvalid: "Enter a valid email address.",
    nameTooLong: "Keep the name under 100 characters.",
    messageTooLong: "Keep the message under 4000 characters.",
  },
  doc: {
    updatedTemplate: "Last updated {date}",
    backToGuide: "Back to the guide's verified facts",
  },
};

export function uiStringsFor(_language?: string): UiStrings {
  return en;
}
