// The first four entries are pinned on world home. Edited times are local sample data.
const lore = {
  iria: {
    name: "Iria Vale", kind: "Character", art: "iria", edited: "2026-12-13T09:02",
    summary: "The only pilot who can cross the sea in a dead calm.",
    tags: ["Navigator", "Saltborn"],
    fields: {"Home port": "Vesper Quay", Allegiance: "Red Fleet", Born: "8 Drift, 34 AS"},
    body: "Iria can hear a coastline before she sees it. At sixteen, she guided the last ship out of Vesper Quay by listening to the bells beneath the harbour."
  },
  port: {
    name: "Vesper Quay", kind: "Location", art: "port", edited: "2026-12-09",
    summary: "A city of white steps built around a bell that rings underwater.",
    tags: ["Harbour", "Bells"],
    fields: {Region: "Inner islands", Landmark: "The drowned quarter"},
    body: "Each morning the children chalk a line above the tide. By evening the lowest steps are clean again, and the bell is one note deeper."
  },
  fleet: {
    name: "Red Fleet", kind: "Faction", art: "fleet", edited: "2026-12-08",
    summary: "Seven ships sworn to bring every lost pilot home.",
    tags: ["Glass traders", "Crossing"],
    fields: {"Home port": "Vesper Quay", Ships: "Seven"},
    body: "Only Iria Vale could take the fleet through the shallows. The captains gave her the lead ship and a red scarf cut from its oldest sail."
  },
  oran: {
    name: "Oran Pike", kind: "Character", art: "oran", edited: "2026-12-07",
    summary: "The last keeper of the old crossing. He taught Iria to listen.",
    tags: ["Navigator", "Keeper"],
    fields: {"Home port": "Vesper Quay", Allegiance: "Sounding Choir", Born: "6 Hush, 2 AS"},
    body: "He still sets a place for Iria Vale at the winter table. Beside her bowl he leaves a new chart, folded so that only the safe water shows."
  },
  still: {
    name: "The Stilling", kind: "Event", art: "sea", edited: "2026-12-13T09:14",
    summary: "At noon the sea turned to glass. The first ship to stop was still a day from land.",
    tags: ["Crossing", "55 AS"],
    fields: {Date: "1 Rime, 55 AS", Region: "Inner islands"},
    body: "At the first sign of calm, Iria Vale ordered the sails cut. Across the strait every ship stopped at once. Only the lightship kept moving."
  },
  glass: {
    name: "Glass compass", kind: "Item", edited: "2026-12-13T08:14",
    summary: "Instead of north, its silver needle points to the last voice it heard.",
    tags: ["Navigation", "Relic"],
    fields: {Maker: "Oran Pike", Material: "Silver and sea glass"},
    body: "The needle has pointed at Iria Vale since the crossing. Oran packed the case with wool to keep it from hearing anything else."
  },
  choir: {
    name: "Sounding Choir", kind: "Faction", edited: "2026-12-12",
    summary: "A guild of singers who use the echoes of the drowned city to chart safe passages.",
    tags: ["Bells", "Navigation"],
    fields: {Leader: "Oran Pike", Seat: "Vesper Quay"},
    body: "A singer stands at each end of the quay. Between their calls, the echoes draw a coastline that shifts with every tide."
  },
  gate: {
    name: "Salt Gate", kind: "Location", edited: "2026-12-10",
    summary: "Twin cliffs guard the western approach. Their shadows meet once a year.",
    tags: ["Crossing", "Strait"],
    fields: {Region: "Inner islands", Passage: "West channel"},
    body: "The Court stretched a chain across the strait. The singers marked a safe way around it with white shells tied to the roots of the cliff."
  },
  court: {
    name: "Brine Court", kind: "Faction", edited: "2026-12-04",
    summary: "The families who tax the strait keep a record of every crossing.",
    tags: ["Trade", "Strait"],
    fields: {Seat: "Salt Gate", Families: "Twelve"},
    body: "Twelve families hold a key apiece. When the chain goes up, all twelve must be found before a single boat can pass."
  },
  needle: {
    name: "Needle Isle", kind: "Location", edited: "2026-12-03",
    summary: "An outcrop of black basalt where the fleet shelters in a storm.",
    tags: ["Harbour", "Basalt"],
    fields: {Region: "Outer islands", Anchorage: "North cove"},
    body: "Seen from the south the island is a single black spire. Behind it a cove holds seven ships, provided the last comes in stern first."
  },
  hollow: {
    name: "The Hollow", kind: "Location", edited: "2026-11-28",
    summary: "A flooded observatory whose dome still tracks the moon.",
    tags: ["Ruins", "Tides"],
    fields: {Region: "Outer islands", Landmark: "The bronze dome"},
    body: "At low water the top of the dome breaks the surface. A brass pointer draws a thin wake across the pool as it follows the moon."
  },
  deep: {
    name: "Deepwell", kind: "Location", edited: "2026-11-24",
    summary: "A spring of fresh water among the southern reefs.",
    tags: ["Reef", "Harbour"],
    fields: {Region: "Southern reefs", Anchorage: "East shoal"},
    body: "A circle of pale water marks the spring. Pilots lower their jars at slack tide, before the salt curls back over the rim."
  },
  bell: {
    name: "The first toll", kind: "Event", edited: "2026-12-01",
    summary: "The bells rang in the drowned quarter for the first time in a hundred tides.",
    tags: ["Bells", "55 AS"],
    fields: {Date: "1 Ebb, 55 AS", Place: "Vesper Quay"},
    body: "The bell rang nine times under the quay. Each note lasted a full watch, long enough for the singers to learn the shape of a street."
  },
  nessa: {
    name: "Nessa Reed", kind: "Character", edited: "2026-12-06",
    summary: "A reef pilot who reads the current in the flight of terns.",
    tags: ["Navigator", "Reef"],
    fields: {"Home port": "Deepwell", Allegiance: "Red Fleet", Born: "19 Ebb, 31 AS"},
    body: "Nessa keeps a strip of blue cloth tied to the mast. When the terns fly against it, she turns the ship towards the spring."
  },
  tern: {
    name: "Mirror tern", kind: "Species", edited: "2026-12-05",
    summary: "A silver-winged bird that nests above freshwater springs.",
    tags: ["Reef", "Tides"],
    fields: {Habitat: "Southern reefs", Nesting: "Flood"},
    body: "The birds skim so low that their wings touch their reflections. From a distance the flock looks like a seam of light on the water."
  },
  calendar: {
    name: "Tide calendar", kind: "System", edited: "2026-12-02",
    summary: "Six months of thirty days, counted from the first Sounding.",
    tags: ["Tides", "Navigation"],
    fields: {Months: "Six", Era: "After Sounding"},
    body: "Pilots cut a notch in the rail for each day of Rime, Drift, Swell, Flood, Ebb and Hush. At the turn of the year they plane it smooth."
  },
  warmth: {
    name: "Warm water at dusk", kind: "Custom", edited: "2026-11-29",
    summary: "A field note from the lowest steps of Vesper Quay.",
    tags: ["Bells", "Tides"],
    fields: {Template: "Field note", Place: "Vesper Quay"},
    body: "The water under Vesper Quay is warm. What if the bells are breathing? Tomorrow I’ll bring a lamp and watch for bubbles between the notes."
  },
  silas: {
    name: "Silas Marr", kind: "Character", edited: "2026-11-26",
    summary: "The toll clerk who keeps a second ledger for missing ships.",
    tags: ["Keeper", "Trade"],
    fields: {"Home port": "Salt Gate", Allegiance: "Brine Court", Born: "3 Rime, 22 AS"},
    body: "Silas leaves a blank line beneath every ship that fails to return. Once a year he reads those names aloud to the families at the gate."
  }
};

const kinds = {
  Character: ["k-character", "M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21v-1c0-8 16-8 16 0v1"],
  Location: ["k-location", "M20 10q0 5-8 12-8-7-8-12a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0"],
  Faction: ["k-faction", "M5 22V4q4-3 8 0t7 0v10q-3 3-7 0t-8 0"],
  Event: ["k-event", "M3 6h18v15H3ZM3 10h18M8 3v5m8-5v5M8 15h2m4 0h2"],
  Item: ["k-item", "m12 2 10 6-10 6L2 8Zm10 6v9l-10 5-10-5V8m10 6v8"],
  Species: ["k-species", "M20 3C10 3 2 6 5 18 17 21 21 13 20 3ZM3 21 15 9"],
  System: ["k-system", "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0Zm-6-3-2 5-5 2 2-5Z"],
  Custom: ["k-custom", "M4 3h16v13l-5 5H4Zm11 18v-5h5M8 8h8m-8 4h5"]
};
