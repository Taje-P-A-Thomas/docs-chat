// Sample mode for Docs Chat: answers in place of the Claude API when no API key is set.
// respond(body) gets the exact request the app would send to messages.create() and returns
// { text } with a cited answer. Citations use the excerpt numbers in the request ([1], [2] ...),
// which is what the page turns into clickable source buttons. See lib/claude.js (useDemo).
//
// - Questions about the built-in Tenant Handbook get hand-written answers. Every fact is tied to a
//   phrase from the handbook, and is only kept (and cited) when that phrase is in one of the
//   excerpts the search returned, so citations always point at the right page.
// - Any other question (or an uploaded document) gets a keyword-matched answer built from the
//   excerpt sentences that share the most words with the question, each cited with its excerpt.
const { tokenize } = require('./lib/search');

const SAMPLE_DOC = 'Tenant Handbook (sample).md';

// ---------- Reading the request ----------
function lastUserText(body) {
  const msgs = Array.isArray(body?.messages) ? body.messages : [];
  const last = msgs[msgs.length - 1];
  if (!last) return '';
  if (typeof last.content === 'string') return last.content;
  return (last.content || [])
    .filter((b) => b && b.type === 'text')
    .map((b) => b.text)
    .join('\n');
}

function prevUserQuestion(body) {
  const msgs = Array.isArray(body?.messages) ? body.messages.slice(0, -1) : [];
  for (let i = msgs.length - 1; i >= 0; i -= 1) {
    if (msgs[i].role === 'user' && typeof msgs[i].content === 'string') return msgs[i].content;
  }
  return '';
}

function parseRequest(body) {
  const text = lastUserText(body);
  const qi = text.lastIndexOf('\n\nQUESTION:');
  const question = (qi >= 0 ? text.slice(qi + '\n\nQUESTION:'.length) : text).trim();
  const ctx = (qi >= 0 ? text.slice(0, qi) : '').replace(/^DOCUMENT EXCERPTS:\s*/, '');
  const excerpts = [];
  if (!/^NO RELEVANT EXCERPTS FOUND/.test(ctx.trim())) {
    const heads = [...ctx.matchAll(/^\[(\d+)\] \((.*), (?:page|section) (\d+)\)$/gm)];
    heads.forEach((m, i) => {
      const start = m.index + m[0].length;
      const end = i + 1 < heads.length ? heads[i + 1].index : ctx.length;
      excerpts.push({ n: Number(m[1]), doc: m[2], page: Number(m[3]), text: ctx.slice(start, end).trim() });
    });
  }
  return { question, excerpts };
}

const norm = (s) => String(s).toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, ' ');

// ---------- Hand-written answers for the sample Tenant Handbook ----------
// Each line lists the handbook phrases (needles) that back it up. A line is kept only when at least
// one of its needles is in a returned excerpt, and it cites every excerpt that holds one.
const L = (text, ...needles) => ({ text, needles });
const TOPICS = [
  {
    id: 'wifi',
    match: [/wi-?fi/, /password/, /internet|broadband/],
    lines: [
      L(
        "The handbook doesn't give a wifi password, because the complex doesn't supply internet: **internet and cable are not included** in your rent, so each tenant sets up their own provider.",
        'Internet and cable are not included',
      ),
      L(
        "- Your provider needs management's approval before drilling or running new cables",
        "Providers need management's approval",
      ),
      L(
        '- For anything else about your unit, you can email the office at office@lignumvitaecourt.example',
        'Office email: office@lignumvitaecourt.example',
      ),
    ],
  },
  {
    id: 'gas',
    match: [/\bgas\b/, /smell/],
    lines: [
      L(
        "If you smell gas, **leave the unit immediately**, don't switch any electrical switches on or off, and call the emergency line from outside.",
        'If you smell gas, leave the unit immediately',
      ),
      L('- The 24/7 emergency line is **+1 876 555 0141**', '24/7 emergency line: +1 876 555 0141'),
      L(
        '- A gas smell counts as an emergency, so a technician responds **within 4 hours**, day or night',
        'a technician responds within 4 hours',
      ),
    ],
  },
  {
    id: 'emergency',
    match: [/leak/, /flood/, /night|after hours|weekend/, /emergenc/, /sewage|no electricity|power (is )?(out|cut)/],
    lines: [
      L(
        'A major leak is an **emergency**, so call the 24/7 emergency line rather than sending a message: a technician responds **within 4 hours**, any time of day or night.',
        'Call the emergency line, do not just send a message',
        'a technician responds within 4 hours',
      ),
      L('- Emergency line: **+1 876 555 0141** (24/7)', '24/7 emergency line: +1 876 555 0141'),
      L(
        '- Emergencies include major leaks, flooding, no electricity to the unit, a gas smell, a broken entry door lock and sewage backup',
        'Emergencies (major leaks, flooding',
      ),
      L(
        "- The resident WhatsApp line is only answered during office hours, so don't rely on it at night",
        'messages answered during office hours',
      ),
      L(
        '- A small drip can wait: routine issues like dripping taps are handled within **5 business days**',
        'Routine issues (dripping taps',
      ),
    ],
  },
  {
    id: 'maintenance',
    match: [
      /maintenance|repair|\bfix|broken|technician/,
      /request/,
      /bulb|filter|batter(y|ies)|toilet|stove|fridge|refrigerator|\btaps?\b|door/,
    ],
    lines: [
      L(
        "Send routine maintenance requests through the **resident WhatsApp line** or by email to the office, with your unit number, a description of the problem, photos if possible and times you're available.",
        'Submit routine maintenance requests through the resident WhatsApp line',
        'Include your unit number, a description of the problem',
      ),
      L(
        '- Emergencies (major leaks, flooding, no electricity, gas smell): a technician within **4 hours**, 24/7, by calling the emergency line',
        'a technician responds within 4 hours',
      ),
      L(
        '- Urgent issues (no water, your only toilet broken, a supplied fridge or stove not working): within **24 hours**',
        'Urgent issues (no water',
      ),
      L(
        '- Routine issues (dripping taps, sticky doors, light fixtures): within **5 business days**',
        'Routine issues (dripping taps',
      ),
      L(
        "- Light bulbs, smoke-detector batteries and A/C filters are the tenant's job, and damage caused by you or your guests is repaired and charged to you",
        'Tenants are responsible for replacing light bulbs',
        'charged to the tenant',
      ),
    ],
  },
  {
    id: 'payment',
    match: [
      /how (do|can|should) i pay|payment method|pay (by|with|in|online|at)/,
      /\bcash\b/,
      /cheque|\bcheck\b/,
      /lynk|\bcard\b|transfer/,
      /receipt/,
    ],
    lines: [
      L(
        "You can pay by **bank transfer** to the account on your lease, **Lynk**, **debit or credit card** at the office, or **manager's cheque**.",
        'Accepted payment methods: bank transfer',
      ),
      L("- Cash isn't accepted at the office, for security reasons", 'Cash is not accepted at the office'),
      L(
        '- Always put your unit number as the payment reference',
        'Always put your unit number as the payment reference',
      ),
      L(
        '- A returned or dishonoured cheque costs **JMD 5,000**, and you then have to pay by bank transfer for six months',
        'A returned or dishonoured cheque',
      ),
      L(
        "- Receipts are emailed within **two business days**; if yours hasn't arrived, contact the office with your payment reference",
        'Receipts are emailed within two business days',
      ),
    ],
    lead: (q) =>
      /\bcash\b/.test(q)
        ? L("No, cash isn't accepted at the office, for security reasons.", 'Cash is not accepted at the office')
        : null,
  },
  {
    id: 'increase',
    match: [/increase|raise|go(es)? up|higher/],
    lines: [
      L(
        'Rent can only go up **at renewal**, and any increase must be communicated **at least 60 days in advance**.',
        'Rent increases, if any, take effect only at renewal',
      ),
      L(
        '- Leases run for 12 months, and management contacts you **60 days** before yours ends to discuss renewal',
        'Management will contact you 60 days before',
      ),
    ],
  },
  {
    id: 'deposit',
    match: [/deposit/, /last month/, /inspection/, /wear and tear|damage/],
    lines: [
      L(
        "Your security deposit equals **one month's rent** and is held for the full lease term.",
        "The security deposit equals one month's rent",
      ),
      L(
        "- It's returned **within 30 days after move-out**, less the cost of damage beyond normal wear and tear, unpaid rent or unpaid utilities",
        'It is returned within 30 days after move-out',
      ),
      L(
        "- There's a move-out inspection; attending is encouraged, and the move-in photos are compared with the unit's condition",
        'Photos taken at move-in are compared',
      ),
      L("- The deposit can't be used as your last month's rent", "The deposit cannot be used as the last month's rent"),
    ],
  },
  {
    id: 'breaklease',
    match: [
      /break(ing)? (my |the |a )?lease|leave early|move out early|end (my|the) lease early/,
      /early/,
      /replacement tenant/,
    ],
    lines: [
      L(
        "Breaking your lease early needs **60 days' written notice** and a lease-break fee equal to **one month's rent**.",
        'Breaking a lease early requires 60 days',
      ),
      L(
        '- The fee is waived if a replacement tenant approved by management takes over your lease',
        'unless a replacement tenant approved by management',
      ),
      L(
        "- Your deposit can't be used to cover the last month's rent",
        "The deposit cannot be used as the last month's rent",
      ),
    ],
  },
  {
    id: 'moveout',
    match: [/notice/, /move(\s|-)?out|moving out/, /leav(e|ing)/, /renew/, /lease end|end of (my|the) lease/],
    lines: [
      L(
        'You need to give **written notice at least 30 days** before your lease end date.',
        'written notice at least 30 days before your lease end date',
      ),
      L(
        '- Notice can be emailed to the office or delivered in person',
        'Notice can be emailed to the office or delivered in person',
      ),
      L(
        '- Leases run for 12 months, and management contacts you **60 days** before the end to discuss renewal',
        'Management will contact you 60 days before',
      ),
      L(
        "- Leaving before your lease ends is different: that needs **60 days' notice** plus a lease-break fee of one month's rent, unless an approved replacement tenant takes over",
        'Breaking a lease early requires 60 days',
      ),
    ],
  },
  {
    id: 'rent',
    match: [/\brent\b/, /\bdue\b/, /\blate\b/, /grace/, /\bfees?\b|penalt/],
    lines: [
      L(
        'Rent is due on the **1st of every month**, with a grace period until the **5th**.',
        'Rent is due on the 1st of every month',
        'A grace period runs until the 5th',
      ),
      L(
        "- Paid after the 5th, there's a late fee of **JMD 3,500**, plus **JMD 500 for each additional day**, up to **JMD 10,000** a month",
        'late fee of JMD 3,500',
      ),
      L(
        "- Pay by bank transfer, Lynk, card at the office or manager's cheque (no cash at the office), with your unit number as the reference",
        'Accepted payment methods: bank transfer',
        'Always put your unit number as the payment reference',
      ),
      L('- A returned cheque costs **JMD 5,000**', 'A returned or dishonoured cheque'),
    ],
  },
  {
    id: 'utilities',
    match: [/utilit/, /electric|\bjps\b|light bill|power bill/, /water|\bnwc\b/, /\bcable\b|\bbills?\b/],
    lines: [
      L(
        '**Water is included** in your rent, but **electricity (JPS) is metered per unit** and is your responsibility.',
        'Water is included in rent for all units',
        'Electricity (JPS) is metered separately',
      ),
      L('- The JPS account has to be in your name **within 14 days** of moving in', 'within 14 days of move-in'),
      L(
        "- Internet and cable aren't included, so you can use any provider (they need approval before drilling or running cables)",
        'Internet and cable are not included',
      ),
      L(
        '- During NWC outages a backup tank supplies all units for about **48 hours**, so please conserve water',
        'approximately 48 hours during NWC outages',
      ),
    ],
    lead: (q) =>
      /electric|\bjps\b|light bill|power bill/.test(q)
        ? L(
            'No, electricity (JPS) is **metered separately for each unit** and is your responsibility; **water is included** in rent.',
            'Electricity (JPS) is metered separately',
            'Water is included in rent for all units',
          )
        : null,
  },
  {
    id: 'parking',
    match: [/park/, /\bcars?\b|vehicle/, /\btow/, /\bwash/, /permit/],
    lines: [
      L('Each unit is assigned **one covered parking space**.', 'Each unit is assigned one covered parking space'),
      L(
        '- A second vehicle can use visitor parking with a monthly permit of **JMD 4,000**, subject to availability',
        'monthly parking permit costing JMD 4,000',
      ),
      L('- Visitor parking is limited to **24 hours** per visit', 'Visitor parking is limited to 24 hours per visit'),
      L(
        "- Cars in another tenant's space or blocking the gate may be towed at the owner's expense",
        "towed at the owner's expense",
      ),
      L(
        '- Car washing is allowed only on **Saturdays, 7:00–11:00 a.m.** at the wash bay, and not during water restrictions',
        'Car washing is allowed only on Saturdays',
      ),
    ],
  },
  {
    id: 'party',
    match: [/part(y|ies)/, /gazebo/, /\bevent|celebrat|birthday|gathering/, /book(ing)? the pool/],
    lines: [
      L(
        "For a party of more than **10 guests**, give the office **48 hours' notice**.",
        'Parties of more than 10 guests require 48 hours',
      ),
      L(
        '- The pool area and gazebo can be booked for a private event for **JMD 8,000**, which includes cleaning',
        'can be booked for private events for a fee of JMD 8,000',
      ),
      L(
        '- Gazebo bookings also need a refundable **JMD 10,000** damage deposit',
        'A refundable JMD 10,000 damage deposit',
      ),
      L(
        '- Quiet hours still apply: from **11:00 p.m.** on Friday and Saturday nights, **10:00 p.m.** other nights',
        'Quiet hours are 10:00 p.m. to 7:00 a.m.',
      ),
    ],
  },
  {
    id: 'quiet',
    match: [/quiet/, /noise|noisy|loud/, /music|television/],
    lines: [
      L(
        'Quiet hours are **10:00 p.m. to 7:00 a.m.** Sunday to Thursday, and **11:00 p.m. to 8:00 a.m.** on Friday and Saturday nights.',
        'Quiet hours are 10:00 p.m. to 7:00 a.m.',
      ),
      L(
        "- During quiet hours, music and TVs mustn't be audible outside your unit",
        'must not be audible outside your unit',
      ),
      L(
        "- Planning a party of more than 10 guests? Give the office 48 hours' notice",
        'Parties of more than 10 guests require 48 hours',
      ),
    ],
  },
  {
    id: 'pets',
    match: [/\bpets?\b/, /\bdogs?\b|pupp(y|ies)/, /\bcats?\b|kitten|animal|\bbirds?\b/],
    lines: [
      L(
        'Yes, pets are allowed with **prior written approval** from management.',
        'Pets are allowed with prior written approval',
      ),
      L('- Dogs over **25 kg** are not permitted', 'Dogs over 25 kg are not permitted'),
      L('- Maximum of **two pets** per unit', 'A maximum of two pets per unit'),
      L(
        '- A one-time, non-refundable pet fee of **JMD 15,000** applies per pet',
        'non-refundable pet fee of JMD 15,000',
      ),
      L(
        "- Dogs must be on a leash in common areas, owners clean up after them immediately, and pets aren't allowed in the pool area",
        'Dogs must be on a leash in all common areas',
        'Pets are not allowed in the pool area',
      ),
    ],
    lead: (q) =>
      /\bdogs?\b|pupp(y|ies)/.test(q)
        ? L(
            "Yes, you can keep a dog with **prior written approval** from management, as long as it's **25 kg or under**.",
            'Pets are allowed with prior written approval',
            'Dogs over 25 kg are not permitted',
          )
        : null,
  },
  {
    id: 'pool',
    match: [/\bpool/, /swim/, /lifeguard/],
    lines: [
      L('The pool is open **daily from 7:00 a.m. to 9:00 p.m.**', 'The pool is open daily from 7:00 a.m. to 9:00 p.m.'),
      L("- There's no lifeguard on duty, so swim at your own risk", 'There is no lifeguard on duty'),
      L('- Children under 12 must be supervised by an adult at all times', 'Children under 12 must be supervised'),
      L(
        "- No glass containers, and pets aren't allowed in the pool area",
        'No glass containers are allowed in the pool area',
        'Pets are not allowed in the pool area',
      ),
    ],
    lead: (q) =>
      /lifeguard|safe|risk/.test(q)
        ? L("No, there's **no lifeguard on duty**, so you swim at your own risk.", 'There is no lifeguard on duty')
        : null,
  },
  {
    id: 'gym',
    match: [/\bgym/, /fitness|work ?out|exercise/],
    lines: [
      L(
        'The gym is open **daily from 5:00 a.m. to 10:00 p.m.**, and you get in with your resident key fob.',
        'The gym is open daily from 5:00 a.m. to 10:00 p.m.',
      ),
      L('- Wipe down equipment after use', 'Wipe down equipment after use'),
      L(
        '- Guests can use the gym only when a resident is with them',
        'Guests may use the gym only when accompanied by a resident',
      ),
    ],
  },
  {
    id: 'deliveries',
    match: [/deliver/, /package|parcel|courier/],
    lines: [
      L(
        'Deliveries are held at the **guard house for up to 3 days**.',
        'Deliveries are held at the guard house for up to 3 days',
      ),
      L(
        '- The front gate is staffed by security **24 hours a day**, and all visitors sign in at the gate',
        'The front gate is staffed by security 24 hours a day',
        'All visitors must sign in at the gate',
      ),
    ],
  },
  {
    id: 'guests',
    match: [/guest/, /visitor/, /stay(ing)? (over|with)|overnight/, /sign in|\bgate\b|security/],
    lines: [
      L(
        'Guests staying longer than **7 consecutive nights** must be registered with the office.',
        'Guests staying longer than 7 consecutive nights',
      ),
      L(
        '- All visitors sign in at the front gate, which security staffs **24 hours a day**',
        'All visitors must sign in at the gate',
        'The front gate is staffed by security 24 hours a day',
      ),
      L('- Visitor parking is limited to **24 hours** per visit', 'Visitor parking is limited to 24 hours per visit'),
      L('- Guests can use the gym only with a resident', 'Guests may use the gym only when accompanied by a resident'),
    ],
  },
  {
    id: 'keys',
    match: [/\bkeys?\b|\bfobs?\b/, /lock(ed)? out|lockout/, /\blost\b|replace/],
    lines: [
      L(
        "If you're locked out after office hours, the on-call guard can let you in for **JMD 3,000**, with valid ID.",
        'A lock-out after office hours costs JMD 3,000',
      ),
      L(
        '- Each unit gets two key fobs; replacement fobs cost **JMD 2,500** each',
        'Each unit receives two key fobs',
        'Replacement fobs cost JMD 2,500 each',
      ),
      L('- Changing the locks yourself needs written approval', 'Painting, changing locks, installing fixtures'),
    ],
    lead: (q) =>
      /replace|lost|how much|cost|extra|spare/.test(q) && !/lock(ed)? out|lockout/.test(q)
        ? L(
            'Replacement key fobs cost **JMD 2,500** each (every unit starts with two).',
            'Replacement fobs cost JMD 2,500 each',
            'Each unit receives two key fobs',
          )
        : null,
  },
  {
    id: 'alterations',
    match: [
      /paint|decorat/,
      /\bhang|\bnails?\b|picture|hooks?\b/,
      /\btv\b|mount/,
      /satellite|\bdish/,
      /alter|renovat|fixture|shel(f|ves)|\bwalls?\b/,
    ],
    lines: [
      L(
        'You can hang pictures with **small nails or adhesive hooks** without asking.',
        'Tenants may hang pictures using small nails or adhesive hooks',
      ),
      L(
        '- Painting, changing locks, installing fixtures or mounting a TV on the wall needs **written approval** first',
        'mounting TVs on walls requires written approval',
      ),
      L("- Satellite dishes aren't permitted on balconies", 'Satellite dishes are not permitted on balconies'),
      L(
        '- Approved alterations may have to be reversed at move-out, at your cost',
        'Any approved alterations may need to be reversed',
      ),
    ],
    lead: (q) =>
      /\btv\b|mount|paint/.test(q)
        ? L(
            'Not without permission: painting, changing locks, installing fixtures or mounting a TV on the wall all need **written approval** from management first.',
            'mounting TVs on walls requires written approval',
          )
        : null,
  },
  {
    id: 'garbage',
    match: [/garbage|trash|rubbish|waste/, /\bbins?\b|recycl/, /bulky|furniture|collection|pick ?up/],
    lines: [
      L(
        'Bag your garbage and put it in the bins at the **collection point near the back gate**, not in corridors or on balconies.',
        'placed in the bins at the collection point near the back gate',
      ),
      L('- Collection is on **Tuesdays and Fridays**', 'Collection is on Tuesdays and Fridays'),
      L('- Plastic bottles go in the blue recycling bin', 'blue recycling bin'),
      L(
        '- Bulky items like furniture have to be arranged with the office, for a removal fee',
        'Bulky items such as furniture',
      ),
    ],
  },
  {
    id: 'office',
    match: [
      /office/,
      /hours|\bopen/,
      /contact|reach|speak|talk/,
      /email|phone|number|whatsapp|\bcall\b/,
      /manager|management/,
    ],
    lines: [
      L(
        "The management office is in **Unit G1**, open **Monday to Friday 9:00 a.m.–5:00 p.m.** and **Saturday 10:00 a.m.–1:00 p.m.** It's closed on Sundays and public holidays.",
        'Management office: Unit G1',
        'Office hours are Monday to Friday',
      ),
      L('- Email: office@lignumvitaecourt.example', 'Office email: office@lignumvitaecourt.example'),
      L(
        '- Resident WhatsApp line: **+1 876 555 0140** (answered during office hours)',
        'Resident WhatsApp line: +1 876 555 0140',
      ),
      L('- 24/7 emergency line: **+1 876 555 0141**', '24/7 emergency line: +1 876 555 0141'),
    ],
  },
];

function rankTopics(q) {
  const lq = norm(q);
  return TOPICS.map((t, i) => ({ t, i, score: t.match.filter((re) => re.test(lq)).length }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || a.i - b.i);
}

// Put the citations before the closing full stop: "... the 5th [1]."
const withCites = (text, ns) => {
  const c = ns.map((n) => `[${n}]`).join(' ');
  return /[.]$/.test(text) ? `${text.slice(0, -1)} ${c}.` : `${text} ${c}`;
};

function citeLine(line, excerpts) {
  const ns = [];
  for (const needle of line.needles) {
    const nd = norm(needle);
    const ex = excerpts.find((e) => norm(e.text).includes(nd));
    if (ex && !ns.includes(ex.n)) ns.push(ex.n);
  }
  return ns;
}

function topicAnswer(topic, q, excerpts, score) {
  const sampleEx = excerpts.filter((e) => e.doc === SAMPLE_DOC);
  if (!sampleEx.length) return null;
  let lines = [...topic.lines];
  const special = topic.lead && topic.lead(norm(q));
  // A question-specific lead replaces the default one, and drops details it already covers.
  if (special) lines = [special, ...lines.slice(1).filter((l) => !l.needles.some((n) => special.needles.includes(n)))];
  const kept = [];
  for (const line of lines) {
    const ns = citeLine(line, sampleEx);
    if (!ns.length) continue;
    let text = line.text;
    // If the lead sentence's page wasn't returned, promote the first detail to the lead.
    if (!kept.length && text.startsWith('- ')) text = `${text.slice(2).replace(/^./, (c) => c.toUpperCase())}.`;
    kept.push(withCites(text, ns));
  }
  if (!kept.length) return null;
  // A single weak keyword match ("company car") only counts when the topic's main answer was found.
  if (score < 2 && !citeLine(lines[0], sampleEx).length) return null;
  const [lead, ...rest] = kept;
  return rest.length ? `${lead}\n\n${rest.join('\n')}` : lead;
}

// ---------- Keyword-matched answers (uploaded documents, other questions) ----------
function cleanExcerptText(text) {
  // Markdown headings were merged into the next sentence when the page was chunked
  // ("## 4. Maintenance requests Submit routine ..."): drop the heading words.
  return String(text)
    .replace(/#{1,6}\s+(?:\d+\.\s+)?(?:\S+\s+)+?(?=[A-Z"“(-])/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function sentencesOf(ex) {
  return cleanExcerptText(ex.text)
    .split(/(?<=[.!?])\s+(?=[A-Z0-9"“(])|\s+-\s+|\s+•\s+/)
    .map((s) => s.trim().replace(/^[-•*]\s*/, ''))
    .filter((s) => s.length > 12)
    .map((s, i) => ({ n: ex.n, i, text: s.length > 320 ? `${s.slice(0, 317).replace(/\s+\S*$/, '')}…` : s }));
}

const boldNumbers = (s) =>
  s.replace(
    /(?:JMD|USD|US\$|J\$|TTD|BBD|\$|£|€)\s?\d[\d,]*(?:\.\d+)?|\b\d[\d,]*(?:\.\d+)?\s?(?:%|percent|business days|days?|hours?|weeks?|months?|years?|kg|minutes?)(?![\w])/g,
    (m) => `**${m}**`,
  );
const endWithStop = (s) => (/[.!?…:]$/.test(s) ? s : `${s}.`);

function bestMatch(q, excerpts) {
  const qt = [...new Set(tokenize(q))];
  let best = 0;
  for (const ex of excerpts) {
    for (const sn of sentencesOf(ex)) {
      const st = new Set(tokenize(sn.text));
      best = Math.max(best, qt.filter((t) => st.has(t)).length);
    }
  }
  return best;
}

function extractive(q, excerpts) {
  const qt = [...new Set(tokenize(q))];
  const wantsNumber =
    /how much|how many|cost|price|fee|charge|amount|allowance|rate|salary|\bpay\b|percent|\bjmd\b|\$/i.test(q);
  const wantsTime = /when|what time|how long|deadline|hours|days|date|by when|until/i.test(q);
  const scored = [];
  for (const ex of excerpts) {
    for (const s of sentencesOf(ex)) {
      const st = new Set(tokenize(s.text));
      const matched = qt.filter((t) => st.has(t)).length;
      if (!matched) continue;
      let score = matched;
      if (wantsNumber && /\d/.test(s.text)) score += 0.6;
      if (wantsTime && /\d|monday|tuesday|wednesday|thursday|friday|saturday|sunday|a\.m\.|p\.m\./i.test(s.text))
        score += 0.4;
      score -= ex.n * 0.01; // prefer the search's best excerpts on ties
      scored.push({ ...s, matched, score });
    }
  }
  const need = qt.length <= 2 ? qt.length : 2;
  const good = scored.filter((s) => s.matched >= need).sort((a, b) => b.score - a.score);
  if (!good.length) return null;
  const lead = good[0];
  const extra = good
    .slice(1)
    .filter((s) => s.text !== lead.text && s.score >= Math.max(need, lead.score - 1.5))
    .slice(0, 3)
    .sort((a, b) => a.n - b.n || a.i - b.i);
  const leadText = withCites(endWithStop(boldNumbers(lead.text)), [lead.n]);
  if (!extra.length) return leadText;
  return `${leadText}\n\nRelated details:\n${extra.map((s) => `- ${boldNumbers(s.text).replace(/[.]$/, '')} [${s.n}]`).join('\n')}`;
}

function notFound(q, excerpts) {
  const subject = q.replace(/[?.!]+$/, '').trim();
  let text = `I couldn't find that in your documents, so I won't guess. None of the sections I searched answer "${subject.length > 80 ? `${subject.slice(0, 77)}…` : subject}".`;
  // Point to a contact if one of the excerpts names one, as the instructions ask.
  for (const ex of excerpts) {
    const s = sentencesOf(ex).find((x) => /@|\bemail\b|\bphone\b|\bwhatsapp\b|\bcontact\b/i.test(x.text));
    if (s) return `${text}\n\nThe document does list a contact you could ask: ${withCites(endWithStop(s.text), [s.n])}`;
  }
  text += '\n\nTry rephrasing with words the document is likely to use, or upload the document that covers it.';
  return text;
}

module.exports = {
  respond(body) {
    const { question, excerpts } = parseRequest(body);
    const q = question || '';
    if (!excerpts.length) return { text: notFound(q, []) };

    // Hand-written answer for the sample handbook, when the question is about one of its topics.
    // When an uploaded document matches the question better than the sample handbook, answer from it.
    const uploadedWins =
      bestMatch(
        q,
        excerpts.filter((e) => e.doc !== SAMPLE_DOC),
      ) >
      bestMatch(
        q,
        excerpts.filter((e) => e.doc === SAMPLE_DOC),
      );
    let topics = uploadedWins ? [] : rankTopics(q);
    // Short follow-ups ("what about pets?", "and for a cat?") borrow the topic of the previous question.
    if (
      !topics.length &&
      !uploadedWins &&
      /^(and|what about|how about|what if|also|so|ok(ay)?)\b/i.test(q) &&
      tokenize(q).length <= 3
    ) {
      topics = rankTopics(prevUserQuestion(body)).map((x) => ({ ...x, score: 1 }));
    }
    for (const { t, score } of topics) {
      const ans = topicAnswer(t, q, excerpts, score);
      if (ans) return { text: ans };
    }
    const ans = extractive(q, excerpts);
    return { text: ans || notFound(q, excerpts) };
  },
};
