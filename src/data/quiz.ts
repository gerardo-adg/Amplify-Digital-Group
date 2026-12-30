/**
 * The qualifying quiz at /quiz/. Every answer is sent with the lead to
 * Netlify Forms, using each question's `name` as the field name.
 * Rename, reorder or drop questions freely; keep each `name` unique.
 */

// `show` limits a question to certain earlier answers, e.g. { service: ["A Website"] }
// `multi` lets people pick more than one answer (checkboxes and a Next button).
// `display` shows friendlier wording for an option (plus a small line under it)
// while the option itself is what gets saved with the lead.
export type Question = {
  name: string; q: string; help?: string; options: string[]; multi?: boolean;
  show?: Record<string, string[]>;
  // Like `show`, but every answer must be one of these (e.g. only "A Website" picked)
  showOnly?: Record<string, string[]>;
  // Switched off: kept here so it's easy to bring back, but not asked
  off?: boolean;
  display?: Record<string, { label: string; sub?: string }>;
};
type When = Record<string, string[]>;

const soon = ["As Soon as Possible", "Within 30 Days"];

export const quiz = {
  eyebrow: "30-Second Quiz",
  title: "See if we're a fit",
  intro: "Answer a few quick questions about your business. If we can help, we'll reach out to you personally.",
  // First question on the website's /quiz/ page only. The Meta ads landing
  // page (/start/) skips it and sends `serviceDefault` instead.
  service: {
    name: "service",
    q: "What do you need help with?",
    help: "Pick all that apply.",
    multi: true,
    // Saved as the service name; shown as the goal
    options: ["Meta Ads", "High-Quality Content", "A Website"],
    display: {
      "Meta Ads": { label: "Get more leads and booked jobs", sub: "Video ads aimed at homeowners in your area" },
      "High-Quality Content": { label: "Look more professional online", sub: "Photos and videos of your work for social media" },
      "A Website": { label: "Get a website that brings in calls", sub: "A new website, or a rebuild of the one you have" },
    },
  } satisfies Question,
  serviceDefault: "Meta Ads",
  // Where each lead came from: sent to Netlify as "source" and to the Meta
  // Pixel as content_name, so organic and paid leads can be told apart.
  // The website quiz reads ?src= from the link (use /quiz/?src=instagram in the bio).
  sources: { landing: "Meta ads landing page", website: "Website", bySrc: { instagram: "Instagram" } as Record<string, string> },
  // Service page slug -> answer to pre-check, from links like /quiz/?service=websites
  serviceBySlug: { "meta-ads": "Meta Ads", content: "High-Quality Content", websites: "A Website" } as Record<string, string>,
  // Every question qualifies the lead. Easy ones first; the money questions
  // come last, once people have momentum.
  questions: [
    {
      name: "business_type",
      q: "What kind of business do you run?",
      options: [
        "Roofing",
        "General Contractor or Remodeling",
        "HVAC, Plumbing or Electrical",
        "Landscaping",
        "Painting",
        "Other Home Service",
      ],
    },
    {
      name: "timeline",
      q: "When do you want to get started?",
      options: ["As Soon as Possible", "Within 30 Days", "In 1–3 Months", "Just Looking for Now"],
    },
    // Website path
    {
      name: "has_website",
      show: { service: ["A Website"] },
      q: "Do you have a website right now?",
      options: ["No, I Don't Have One", "Yes, but It's Outdated", "Yes, but It Doesn't Bring in Calls"],
    },
    // One budget question at most. Monthly for ads and/or content (even if
    // they also want a website); the one-time website budget only when a
    // website is all they picked.
    {
      name: "marketing_budget",
      // OFF for now (Dec 2026): while lead volume is low, every submission counts as a Lead
      off: true,
      show: { service: ["Meta Ads", "High-Quality Content"] },
      q: "What's your total monthly marketing budget?",
      help: "Everything you'd spend each month, including our service. A ballpark is fine.",
      options: ["Under $2K", "$2K–$3K", "$3K–$5K", "$5K–$10K", "Over $10K", "Not Sure Yet"],
    },
    {
      name: "website_budget",
      off: true,
      showOnly: { service: ["A Website"] },
      q: "What's your budget for the website?",
      help: "A one-time cost. A ballpark is fine.",
      options: ["Under $1,500", "$1,500–$2,500", "Over $2,500", "Not Sure Yet"],
    },
  ] satisfies Question[],
  // Each lead gets a hidden "priority" field so you know who to call first.
  // The monthly budget has to cover everything they picked, so the lead is
  // judged on one plan: ads + content together, else ads, else content, else
  // the website (a website with ads or content follows the monthly plan; the
  // website itself is quoted on the call). Pricing behind the numbers:
  // ads = $3.5K–$6K setup + $2K/month + their ad spend; content ≈ $2K/month.
  // A rule matches when every listed question's answer is one of its options.
  // While the budget questions are off (see `off` above), there's no "Not a fit":
  // every submission is a Lead for the Meta Pixel. Hot = wants to start within
  // 30 days, Warm = later. To go back, remove `off: true` from the budget
  // questions and swap `plans` for `plansWithBudget` below.
  priority: {
    labels: { hot: "🔥 Hot", warm: "Warm", notFit: "Not a fit" },
    plans: [
      { name: "Any", needs: [], notFit: [], hot: [{ timeline: soon }] },
    ],
  } as { labels: { hot: string; warm: string; notFit: string }; plans: { name: string; needs: string[]; notFit: When[]; hot: When[] }[] },
  contact: {
    q: "Where should we reach you?",
    help: "We'll look over your answers and reach out to you personally. No spam, ever.",
    submit: "Apply Now",
    // Consent for calls and texts (TCPA). Have this reviewed if you text leads.
    // A2P 10DLC: text consent is its own unchecked, optional checkbox per
    // message type, never bundled with submitting the form.
    smsOptIns: [
      {
        name: "sms_consent_service",
        label: "I agree to receive customer care text messages from Amplify Digital Group LLC about my inquiry, scheduling and follow-ups at the phone number provided. Message frequency varies. Message and data rates may apply. Reply HELP for help or STOP to opt out.",
      },
      {
        name: "sms_consent_marketing",
        label: "I agree to receive marketing text messages from Amplify Digital Group LLC, such as offers and updates, at the phone number provided. Message frequency varies. Message and data rates may apply. Reply HELP for help or STOP to opt out.",
      },
    ],
    // Under the button: calls and email only (texts need a checkbox above)
    consent:
      "By clicking Apply Now, you agree that Amplify Digital Group LLC may call and email you about your inquiry and our services. Consent isn't a condition of any purchase.",
  },
  // After they submit: book a strategy call right there (GoHighLevel calendar).
  // Paste the calendar's booking link in `calendarUrl` (e.g.
  // https://api.leadconnectorhq.com/widget/booking/XXXX). Empty = placeholder box.
  booking: {
    calendarUrl: "https://api.leadconnectorhq.com/widget/booking/GLax0Ieb6LZBMNVJs4LE",
    received: "Answers received",
    eyebrow: "Last step",
    title: "Book your video strategy call",
    body: "Pick a time for a quick video call. We'll talk face to face about your business and show you exactly how we'd bring you more jobs.",
    coverTitle: "What we'll cover",
    // Phones show this one line instead of the full list, so the calendar comes up sooner
    coverShort: "We'll cover where your jobs come from, how our video ads would work for you, and pricing.",
    covers: [
      "Where your jobs come from today, and what's keeping you from getting more",
      "How our video ads would work for your trade and the area you serve",
      "Pricing, timeline, and whether we're a good fit for your business",
    ],
    // The first tag gets a camera icon so it's obvious the call is on video
    meta: ["Video call", "About 45 minutes", "Free, no obligation"],
    later: "Can't pick a time right now? No problem. We'll reach out to you personally.",
  },
  done: {
    title: "You're all set",
    body: "Thanks! We've got your answers and we'll reach out to you personally soon.",
    // Shown instead when the lead is labeled "Not a fit"
    notFit: {
      title: "Thanks",
      body: "Based on your answers, we may not be the right fit right now, but we'll keep your info on file and reach out if that changes.",
    },
  },
};

// Lead labels used when the budget questions are on. The monthly budget has to
// cover everything they picked: ads + content, else ads, else content, else website.
// Pricing behind the numbers: ads = $3.5K–$6K setup + $2K/month + ad spend; content ≈ $2K/month.
export const plansWithBudget = {
  plans: [
      {
        name: "Ads + content",
        needs: ["Meta Ads", "High-Quality Content"],
        // $2K ads fee + $2K content + ad spend
        notFit: [{ marketing_budget: ["Under $2K", "$2K–$3K", "$3K–$5K"] }],
        hot: [{ timeline: soon, marketing_budget: ["$5K–$10K", "Over $10K"] }],
      },
      {
        name: "Ads",
        needs: ["Meta Ads"],
        // Under $3K leaves less than $1K a month for ad spend after the $2K fee
        notFit: [{ marketing_budget: ["Under $2K", "$2K–$3K"] }],
        hot: [{ timeline: soon, marketing_budget: ["$3K–$5K", "$5K–$10K", "Over $10K"] }],
      },
      {
        name: "Content",
        needs: ["High-Quality Content"],
        notFit: [{ marketing_budget: ["Under $2K"] }],
        hot: [{ timeline: soon, marketing_budget: ["$2K–$3K", "$3K–$5K", "$5K–$10K", "Over $10K"] }],
      },
      {
        name: "Website",
        needs: ["A Website"],
        notFit: [{ website_budget: ["Under $1,500"] }],
        hot: [{ timeline: soon, website_budget: ["$1,500–$2,500", "Over $2,500"] }],
      },
    ]
};
