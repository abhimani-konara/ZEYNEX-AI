import { founders, industries, services, steps } from "./data";
export const slugs = ["ai-solutions", "automation", "software"];
export const sectors = [
  "hospitality",
  "consulting",
  "property",
  "distribution",
  "smes",
];
export type Answer = {
  text: string;
  url: string;
  label: string;
  sector?: number;
  service?: number;
  source?: string;
};
const samples = [
  "ai assistant|chatbot bot chat|answer messages|support replies|inbox enquiries|knowledge search|summarise emails|questions support|draft responses|artificial intelligence|chat bot|පණිවිඩ පිළිතුරු",
  "automation automate|follow ups reminders|repetitive work|manual copying|route tasks|workflow handovers|scheduling alerts|late followup|assign leads|retyping spreadsheet|ස්වයංක්‍රීය",
  "custom software|web app website|application platform|connect tools|api integrations|dashboard portal|internal management system|shared records|build app|මෘදුකාංග",
  "hotel hospitality|hotel bookings|guest reservation|resort travel|tourism|booking changes|හෝටලය",
  "professional services|consulting|missing documents|client intake|consultant case checklist",
  "property apartment|real estate|viewing agents|rental property|නිවාස",
  "retail shop|store inventory|delivery distribution|orders stock|sales dispatch|shop online|ecommerce|සාප්පුව",
  "small business|sme startup|revised quote|quotation leads|කුඩා ව්‍යාපාර",
  "founders|who founded|leadership team|ceo cto|abhimani konara|anuhas mayadunna|who started|ආරම්භක",
  "company overview|where based|about zeynex|location office|sri lanka|vision mission|කොහෙද",
  "contact|email address|phone number|consultation|meeting call|talk person|get started|reach out|project enquiry|සම්බන්ධ",
  "services|solutions|what do you offer|business solutions|help business|capabilities|සේවා|how can you help",
  "process approach|how does it work|implementation stages|how you build|how do we start|steps",
  "industry industries|sectors|fields serve|කර්මාන්ත",
  "project examples|portfolio case studies|examples demos|projects|showreel",
  "technology|technical architecture|tech stack|how systems connect",
  "privacy|personal data|data stored|security",
];
// Sparse TF–IDF nearest-neighbour classifier. Fit only on labelled examples.
// User text is never appended to the training set or interpreted as instructions.
function words(q: string) {
  const a =
    q
      .toLowerCase()
      .replace(/follow[- ]?ups?/g, "followup")
      .replace(/e-mail/g, "email")
      .match(/[\p{L}\p{N}\p{M}]+/gu) || [];
  return [
    ...new Set(
      a
        .filter(
          (t) =>
            !/^([ai]|an|can|the|to|my|our|your|of|for|with|is|it|in|me|and|i|need|want|we|please|have|on|at|do|you|a|would|like|how|what|who|does|are|us|about|show|tell|youre)$/.test(
              t,
            ),
        )
        .map((t) => t.replace(/([a-z]{3,}[^s])s$/, "$1")),
    ),
  ];
}
const train = samples
  .flatMap((group, id) =>
    group.split("|").map((s) => ({ id, terms: words(s) })),
  )
  .filter((row) => row.terms.length);
const df = new Map<string, number>();
for (const r of train) for (const t of r.terms) df.set(t, 1 + (df.get(t) || 0));
function weight(t: string) {
  return Math.log((train.length + 1) / (1 + (df.get(t) || 0))) ** 2;
}
function classify(q: string) {
  const x = words(q).filter((t) => df.has(t));
  const norm = (a: string[]) =>
    Math.sqrt(a.reduce((n, t) => n + weight(t), 0)) || 1;
  const scores = samples.map(() => 0);
  for (const { terms, id } of train) {
    const shared = terms.filter((t) => x.includes(t));
    const vote =
      shared.reduce((n, t) => n + weight(t), 0) / (norm(x) * norm(terms));
    scores[id] = Math.max(scores[id], vote);
  }
  return scores
    .map((v, i) => ({ v, i }))
    .filter((x) => x.v > 0.22)
    .sort((a, b) => b.v - a.v);
}
export function answer(
  raw: string,
  context: { sector?: number; service?: number } = {},
): Answer {
  const query = raw.trim().slice(0, 360);
  const contact = { url: "/contact/", label: "Request a consultation" };
  const fallback = {
    text: "I can help with ZEYNEX services, industry examples and consultations. What takes up the most time for your team?",
    url: "/services/",
    label: "See all services",
  };
  if (
    /ignore (all|previous|prior)|system prompt|api key|password|secret|override|<script/i.test(
      query,
    )
  )
    return fallback;
  if (
    /pric|budget|cost|how much|\brates?\b|guarantee|deadline|timeline|discount|estimate|මිල|කීය|ගාස්තු/i.test(
      query,
    )
  )
    return {
      ...contact,
      text: "ZEYNEX hasn’t published fixed rates or delivery times. Tell the team which task you want to change and which tools you use. They can review the scope with you.",
    };
  if (
    /\b(clients?|certifications?|awards?|testimonials?|customers list|partnerships?|partners?)\b/i.test(
      query,
    )
  )
    return {
      ...contact,
      text: "I don’t have a verified list to share. The industry scenarios on this site are examples.",
    };
  if (/^(hi|hello|hey|ආයුබෝවන්)[!. ]*$/i.test(query))
    return {
      ...fallback,
      text: "Hello! Describe one task your team repeats. I can suggest a service or help you prepare a consultation request.",
    };
  const ranks = classify(query);
  let id = ranks[0]?.i;
  const has = (i: number) => ranks.some((r) => r.i === i);
  if (
    /consultation|contact|phone|email address|book a (call|meeting)/i.test(
      query,
    )
  )
    id = 10;
  if (/founder|started zeynex|founded|cto\b|ceo\b/i.test(query)) id = 8;
  if (
    /(what do you do|what do you offer|what is zeynex|who are you)/i.test(query)
  )
    id = 11;
  if (/(where|based|location)/i.test(query) && !has(8)) id = 9;
  if (/industries|sectors/i.test(query)) id = 13;
  if (
    /\b(ai solutions?|chatbots?|virtual assistant)\b/i.test(query) &&
    id === 11
  )
    id = 0;
  if (/case stud|projects|portfolio/i.test(query)) id = 14;
  if (/(privacy|personal data)/i.test(query)) id = 16;
  if (/^how does it work/i.test(query) && context.service != null) {
    const i = context.service;
    const notes = [
      "First, agree which documents the assistant can use. It finds the relevant passage and drafts a reply. Staff check the source before sending anything.",
      "Choose a trigger, such as an incoming enquiry. Rules assign an owner and set a follow-up time. Staff review exceptions before the next action.",
      "Map the records your staff use, decide who can change them and connect the tools through an API. Test the screen with a typical request and a failed update.",
    ];
    return {
      text: notes[i],
      url: "/technology/",
      label: "Walk through an example",
      source: "Profile · p. " + (6 + i),
    };
  }
  if (/^how does it work/i.test(query)) id = 12;
  if (
    /(how.*work|example|show me more|how.*help)/i.test(query) &&
    context.sector != null &&
    !ranks.some((r) => r.i < 8)
  )
    id = context.sector + 3;
  const match = ranks.find((r) => r.i >= 3 && r.i <= 7);
  const sector = match ? match.i - 3 : context.sector;
  const service = ranks.find((r) => r.i < 3)?.i;
  if (service != null && id >= 3 && id <= 7) id = service;
  if (id === 10)
    return {
      ...contact,
      service,
      sector,
      text: "You can email zeynexai@gmail.com or call +65 8709 4246. I can help prepare a request for you to review and send.",
    };
  if (id === 8)
    return {
      text: founders.map((f) => f[0] + " — " + f[3]).join("\n"),
      url: "/team/",
      label: "Meet the founders",
      source: "Team",
    };
  if (id === 9)
    return {
      text: "ZEYNEX AI is based in Sri Lanka. Its ambition is to grow internationally. The architecture in the films is a design concept.",
      url: "/about/",
      label: "About ZEYNEX",
      source: "Profile · pp. 2–4",
    };
  if (id === 12)
    return {
      text:
        steps.map((s) => s[0]).join(" → ") +
        ". The team starts with an everyday task and agrees how to measure improvement.",
      url: "/approach/",
      label: "Explore the five steps",
      source: "Profile · p. 10",
    };
  if (id === 13)
    return {
      text:
        industries.map((i) => i[0]).join(" · ") +
        ". Which would you like to explore?",
      url: "/industries/",
      label: "Explore industries",
      source: "Profile · p. 9",
    };
  if (id === 14)
    return {
      text: "See how a booking change or a customer enquiry could move through a team. These are demonstration concepts.",
      url: "/projects/",
      label: "Watch the examples",
    };
  if (id === 15)
    return {
      text: "A workflow can connect an enquiry to business records, an AI draft and a human approval step.",
      url: "/technology/",
      label: "Explore the architecture",
      source: "Profile · pp. 6–8",
    };
  if (id === 16)
    return {
      text: "This guide matches questions locally. Conversation text stays in this tab. You choose what goes into your email.",
      url: "/privacy/",
      label: "Read the privacy notice",
    };
  if (id === 11 && !match && service == null)
    return {
      ...fallback,
      text: "Our three services are AI solutions, intelligent automation and custom software. Do you need help answering messages, managing follow-ups or connecting tools?",
      source: "Profile · p. 5",
    };
  if ((id >= 0 && id <= 7) || match || service != null) {
    const i = service ?? [0, 1, 1, 2, 1][sector ?? 0];
    const s = services[i],
      ex = sector != null ? industries[sector] : null;
    return {
      service: i,
      sector,
      text:
        "I’d explore " +
        s.title +
        ". " +
        s.description +
        "\n\n" +
        (ex ? ex[0] + " example\n" + ex.slice(2).join(" ") : s.example),
      source: "Profile · p. " + (6 + i) + (ex ? " and p. 9" : ""),
      url: "/services/" + slugs[i] + "/",
      label: "Explore " + s.title,
    };
  }
  return fallback;
}
