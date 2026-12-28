// Handbook topics about life in the building: parking, parties, quiet hours, pets, pool, gym, deliveries, guests, keys, alterations, garbage, the office.
// Part of the sample-mode answers in handbook-answers.js (which keeps the topics in this order).
const { L } = require('./answer-line');

/** @type {import('./handbook-answers').Topic[]} */
module.exports = [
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
