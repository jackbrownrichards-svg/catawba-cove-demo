/* Catawba Cove Pools & Docks — Example Demo Configuration (100% client-side, zero backend) */
window.DEMO_CONFIG = {
  company: {
    name: "Catawba Cove Pools & Docks",
    shortName: "Catawba Cove",
    ownerName: "Grant",
    town: "Mooresville & Lake Norman, NC (example)",
    bookingUrl: "https://cal.example.com/catawba-cove/site-walkthrough",
    serviceUrl: "https://cal.example.com/catawba-cove/seasonal-service",
    pilotCost: 1500,
    typicalReplyLabel: "26+ hrs"
  },
  presets: [
    {
      label: "Custom gunite pool · Cornelius",
      name: "Rachel & Matt",
      contact: "(704) 555-0142",
      town: "Cornelius",
      project: "Custom Pool",
      notes: "Looking for an in-ground gunite pool with a sun shelf and travertine coping before next summer. Sloped backyard near The Peninsula."
    },
    {
      label: "Covered dock & boat lift · Mooresville",
      name: "Greg",
      contact: "greg.example@example.com",
      town: "Mooresville",
      project: "Dock & Boat Lift",
      notes: "Need a replacement single-slip covered pier with a 10,000 lb lift off Brawley School Rd. Already have our Duke Energy shoreline permit number."
    },
    {
      label: "Waterfront landscape lighting · Davidson",
      name: "Claire",
      contact: "(704) 555-0193",
      town: "Davidson",
      project: "Landscape Lighting",
      notes: "Want low-voltage architectural lighting along the walkway down to the pier plus subtle dock piling lights."
    }
  ],
  projectValues: {
    "Custom Pool": 88000,
    "Dock & Boat Lift": 46000,
    "Landscape Lighting": 8500,
    "Outdoor Kitchen & Patio": 34000
  },
  quietEstimates: [
    {
      id: "est-1",
      homeowner: "Mark & Sarah H.",
      town: "Cornelius",
      project: "Custom Gunite Pool & Sun Shelf",
      value: 92000,
      daysQuiet: 4,
      contact: "(704) 555-0118",
      cadenceDay: 3,
      sampleReply: "Thanks Grant — we were comparing two layouts over the weekend. Can we walk the yard Thursday at 4pm to lock in the coping?"
    },
    {
      id: "est-2",
      homeowner: "David R.",
      town: "Mooresville",
      project: "Covered Double-Slip Dock & 10k lb Lift",
      value: 48500,
      daysQuiet: 8,
      contact: "(704) 555-0164",
      cadenceDay: 7,
      sampleReply: "Still interested, just waiting on HOA color sign-off. Let's hold a spot on your late-spring build calendar."
    },
    {
      id: "est-3",
      homeowner: "Elena & Tom K.",
      town: "Davidson",
      project: "Waterfront & Pier Landscape Lighting",
      value: 9400,
      daysQuiet: 14,
      contact: "elena.k@example.com",
      cadenceDay: 14,
      sampleReply: "Glad you checked in — yes, we'd love to go ahead with Option B (28 brass fixtures + pier path)."
    },
    {
      id: "est-4",
      homeowner: "Brett W.",
      town: "Denver",
      project: "Composite Decking & Boat Lift Cable Upgrade",
      value: 18200,
      daysQuiet: 6,
      contact: "(704) 555-0181",
      cadenceDay: 3,
      sampleReply: "Appreciate the follow-up. Any chance your crew can start before Memorial Day?"
    }
  ],
  cadenceTemplates: {
    3: {
      label: "Day 3 · Light check-in",
      sms: "Hi {name} — {owner} with {short}. Just making sure the estimate for your {project} in {town} came through clearly. Happy to adjust anything or answer questions whenever you're ready.",
      emailSubject: "Quick check-in on your {project} estimate",
      emailBody: "Hi {name},\n\nJust checking in to make sure our written estimate for your {project} in {town} arrived cleanly. No rush at all — if you'd like to compare material options or adjust scope, reply right here or grab a quick call: {bookingUrl}\n\nBest,\n{owner}\n{company}"
    },
    7: {
      label: "Day 7 · Helpful nudge",
      sms: "Hi {name}, {owner} at {short} here. Quick heads-up: our {town} crew schedule is starting to fill for next month. If you're still considering the {project}, let me know and I can keep a build window in mind.",
      emailSubject: "Build window update · {project} ({town})",
      emailBody: "Hi {name},\n\nWanted to share a quick scheduling note — our crews working around {town} are booking out for next month. If you're still weighing the {project}, we're happy to walk through any remaining details or lock in a target start window.\n\nSimply reply to this email to pause or continue.\n\nBest,\n{owner}\n{company}"
    },
    14: {
      label: "Day 14 · Polite close-the-loop",
      sms: "Hi {name} — {owner} from {short}. I don't want to crowd your phone, so this is my last check-in on your {project} estimate. If timing shifted to later this year, just say the word and I'll set a reminder for then.",
      emailSubject: "Closing the loop on your {project} estimate",
      emailBody: "Hi {name},\n\nI don't want to clutter your inbox, so this is my last check-in on the {project} proposal we sent over. If you've paused the project for later in the season, just reply with a rough month and we'll stay out of your way until then.\n\nBest,\n{owner}\n{company}"
    }
  },
  seasonalCampaigns: {
    spring: {
      id: "spring",
      label: "Spring Opening & Lift Check",
      seasonTag: "March – April",
      avgTicket: 585,
      summary: "Fills March & April service routes with past pool and dock owners before peak build season hits.",
      template: "Hi {firstName}! {owner} at {short} here. Lake Norman spring openings are booking up — want us to reserve a spot for your {lastService} check & opening in {town}? Pick a morning here: {serviceUrl} (Reply STOP to opt out)"
    },
    summer: {
      id: "summer",
      label: "Pre-Summer Dock & Hardware",
      seasonTag: "May",
      avgTicket: 440,
      summary: "Catches lift cables, bumper wear, and pier hardware before Memorial Day weekend traffic.",
      template: "Hi {firstName}, {owner} from {short}. Before Memorial Day hits, we're doing pre-summer dock & lift safety checks around {town} (cables, motors, bumpers). Grab a slot here if you want us to swing by: {serviceUrl} (Reply STOP to opt out)"
    },
    fall: {
      id: "fall",
      label: "Fall Winterization & Timers",
      seasonTag: "Oct – Nov",
      avgTicket: 520,
      summary: "Turns quiet October–November weeks into steady recurring pool closing and lighting timer resets.",
      template: "Hi {firstName}! {owner} at {short}. Daylight saving & cooler nights are coming up — want us on the calendar in {town} for your {lastService} winterization and lighting timer reset? Book here: {serviceUrl} (Reply STOP to opt out)"
    }
  },
  pastClients: [
    {
      id: "pc-1",
      firstName: "Lauren",
      town: "Cornelius",
      contact: "(704) 555-0124",
      lastService: "Gunite Pool & Automation",
      builtYear: "2024",
      optedIn: true
    },
    {
      id: "pc-2",
      firstName: "Kevin",
      town: "Mooresville",
      contact: "(704) 555-0137",
      lastService: "Covered Pier & 10k lb Lift",
      builtYear: "2023",
      optedIn: true
    },
    {
      id: "pc-3",
      firstName: "Hannah",
      town: "Davidson",
      contact: "hannah.m@example.com",
      lastService: "Waterfront Lighting & Patio",
      builtYear: "2025",
      optedIn: true
    },
    {
      id: "pc-4",
      firstName: "Scott",
      town: "Sherrills Ford",
      contact: "(704) 555-0159",
      lastService: "Double-Slip Dock & Lift",
      builtYear: "2024",
      optedIn: true
    }
  ]
};
