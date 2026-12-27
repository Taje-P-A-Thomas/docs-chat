// Hand-written sample-mode answers for the built-in Tenant Handbook, used by demo.js.
// Each line lists the handbook phrases (needles) that back it up. A line is kept only when at least
// one of its needles is in a returned excerpt, and it cites every excerpt that holds one.
/**
 * One line of an answer and the handbook phrases that back it up.
 * @typedef {{ text: string, needles: string[] }} AnswerLine
 */
/**
 * A handbook topic: the questions it answers, its lines (the first is the lead), and an optional
 * lead for particular questions (it gets the question in lower case).
 * @typedef {{ id: string, match: RegExp[], lines: AnswerLine[], lead?: (q: string) => AnswerLine | null }} Topic
 */

/** @param {string} text @param {...string} needles @returns {AnswerLine} */
const L = (text, ...needles) => ({ text, needles });

/** @type {Topic[]} */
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

module.exports = { L, TOPICS };
