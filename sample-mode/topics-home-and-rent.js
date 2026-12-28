// Handbook topics about the home itself and money: wifi, gas, emergencies, repairs, rent, deposit, leaving, utilities.
// Part of the sample-mode answers in handbook-answers.js (which keeps the topics in this order).
const { L } = require('./answer-line');

/** @type {import('./handbook-answers').Topic[]} */
module.exports = [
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
];
