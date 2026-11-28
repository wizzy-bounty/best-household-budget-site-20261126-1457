const BudgetData = {
  monthLabel: "November 2026",
  householdName: "Family of four",
  income: 6840,
  extraDebt: 150,
  categories: [
    { id: "housing", name: "Housing", group: "Needs", planned: 1850, spent: 1850, note: "Mortgage and home insurance" },
    { id: "groceries", name: "Groceries", group: "Needs", planned: 860, spent: 612, note: "Food, pantry, and school lunches" },
    { id: "utilities", name: "Utilities", group: "Needs", planned: 286, spent: 241, note: "Electric, water, internet, mobile" },
    { id: "transport", name: "Transport", group: "Needs", planned: 420, spent: 318, note: "Fuel, transit passes, parking" },
    { id: "childcare", name: "Childcare & school", group: "Needs", planned: 640, spent: 640, note: "After-school care and fees" },
    { id: "health", name: "Insurance & health", group: "Needs", planned: 468, spent: 402, note: "Premiums, pharmacy, dentist" },
    { id: "household", name: "Household supplies", group: "Needs", planned: 130, spent: 86, note: "Cleaning, laundry, small repairs" },
    { id: "dining", name: "Dining out", group: "Wants", planned: 240, spent: 164, note: "Two family meals and coffee" },
    { id: "subscriptions", name: "Subscriptions", group: "Wants", planned: 96, spent: 96, note: "Streaming, music, cloud storage" },
    { id: "fun", name: "Fun & gifts", group: "Wants", planned: 180, spent: 92, note: "Birthdays and weekend plans" },
    { id: "savings", name: "Savings & goals", group: "Savings", planned: 700, spent: 520, note: "Emergency fund and planned goals" },
    { id: "debt", name: "Debt payoff", group: "Savings", planned: 260, spent: 260, note: "Minimums plus extra principal" },
    { id: "buffer", name: "Buffer", group: "Savings", planned: 210, spent: 0, note: "For price rises and surprises" }
  ],
  transactions: [
    { id: "t1", name: "Grocery market", category: "groceries", amount: 86.40, date: "Nov 24" },
    { id: "t2", name: "Electric bill", category: "utilities", amount: 118.20, date: "Nov 23" },
    { id: "t3", name: "Fuel", category: "transport", amount: 54.10, date: "Nov 22" },
    { id: "t4", name: "Pharmacy", category: "health", amount: 38.75, date: "Nov 21" },
    { id: "t5", name: "School lunch top-up", category: "childcare", amount: 45.00, date: "Nov 20" },
    { id: "t6", name: "Streaming", category: "subscriptions", amount: 18.99, date: "Nov 19" }
  ],
  bills: [
    { id: "b1", name: "Mortgage", amount: 1850, due: "Dec 1", paid: false, autopay: true },
    { id: "b2", name: "Internet", amount: 74, due: "Nov 30", paid: false, autopay: true },
    { id: "b3", name: "Mobile phones", amount: 96, due: "Dec 3", paid: false, autopay: false },
    { id: "b4", name: "Car insurance", amount: 142, due: "Dec 6", paid: false, autopay: true },
    { id: "b5", name: "Water", amount: 63, due: "Nov 27", paid: true, autopay: true },
    { id: "b6", name: "Card minimum", amount: 68, due: "Dec 9", paid: false, autopay: false }
  ],
  goals: [
    { id: "g1", name: "Emergency fund", target: 12000, saved: 7450, monthly: 350, note: "Three months of core bills" },
    { id: "g2", name: "Roof repair", target: 4800, saved: 2150, monthly: 220, note: "Quote booked for spring" },
    { id: "g3", name: "Holiday gifts", target: 900, saved: 610, monthly: 90, note: "No January card balance" },
    { id: "g4", name: "Car service", target: 650, saved: 430, monthly: 65, note: "Tyres and annual service" }
  ],
  debts: [
    { id: "d1", name: "Everyday card", balance: 2340, apr: 22.9, payment: 68 },
    { id: "d2", name: "Personal loan", balance: 5900, apr: 9.4, payment: 212 },
    { id: "d3", name: "Store card", balance: 780, apr: 26.9, payment: 35 }
  ],
  review: [
    { id: "r1", title: "Check the two biggest categories", detail: "Housing is fixed; groceries still have $248 of room.", done: true },
    { id: "r2", title: "Confirm autopay before Dec 1", detail: "Mortgage, internet, and car insurance are scheduled.", done: true },
    { id: "r3", title: "Move the leftover buffer", detail: "Send unassigned money to the roof repair goal.", done: false },
    { id: "r4", title: "Plan one no-spend weekend day", detail: "Protects dining and fun money without cutting family time.", done: false },
    { id: "r5", title: "Review subscriptions together", detail: "Keep music and cloud; pause one streaming service.", done: false }
  ]
};

const BudgetScenarios = {
  family: { label: "Family of 4", income: 6840, multipliers: {} },
  reset: {
    label: "50/30/20 reset",
    income: 6840,
    planned: {
      housing: 1750, groceries: 760, utilities: 270, transport: 360, childcare: 560,
      health: 430, household: 120, dining: 420, subscriptions: 160, fun: 360,
      savings: 820, debt: 360, buffer: 188
    }
  },
  tight: {
    label: "Tight month",
    income: 6840,
    multipliers: { dining: 0.55, subscriptions: 0.65, fun: 0.5, groceries: 0.92, transport: 0.9 },
    planned: { savings: 780, debt: 420, buffer: 320 }
  }
};
