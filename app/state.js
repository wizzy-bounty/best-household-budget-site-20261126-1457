const BudgetState = (() => {
  const storageKey = "hearthledger-budget-v1";
  let state = loadState();
  let activeFilter = "All";
  let activeScenario = "family";

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function loadState() {
    try {
      const saved = window.localStorage.getItem(storageKey);
      if (saved) return JSON.parse(saved);
    } catch (error) {
      return clone(BudgetData);
    }
    return clone(BudgetData);
  }

  function saveState() {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(state));
    } catch (error) {
      return false;
    }
    return true;
  }

  function resetState() {
    state = clone(BudgetData);
    activeScenario = "family";
    activeFilter = "All";
    saveState();
  }

  function money(value) {
    const rounded = Math.round(Number(value) || 0);
    return "$" + rounded.toLocaleString("en-US");
  }

  function moneyExact(value) {
    return "$" + (Number(value) || 0).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }

  function percent(value) {
    return Math.round((Number(value) || 0) * 100) + "%";
  }

  function categoryById(id) {
    return state.categories.find((category) => category.id === id);
  }

  function totals() {
    const assigned = state.categories.reduce((sum, category) => sum + category.planned, 0);
    const spent = state.categories.reduce((sum, category) => sum + category.spent, 0);
    const leftToAssign = state.income - assigned;
    const remaining = assigned - spent;
    const savingsPlanned = state.categories
      .filter((category) => category.group === "Savings")
      .reduce((sum, category) => sum + category.planned, 0);
    const unpaidBills = state.bills.filter((bill) => !bill.paid);
    return {
      assigned,
      spent,
      leftToAssign,
      remaining,
      savingsRate: state.income ? savingsPlanned / state.income : 0,
      assignedShare: state.income ? assigned / state.income : 0,
      unpaidTotal: unpaidBills.reduce((sum, bill) => sum + bill.amount, 0),
      unpaidCount: unpaidBills.length,
      reviewDone: state.review.filter((item) => item.done).length
    };
  }

  function groupTotals() {
    const groups = ["Needs", "Wants", "Savings"];
    return groups.map((group) => {
      const planned = state.categories
        .filter((category) => category.group === group)
        .reduce((sum, category) => sum + category.planned, 0);
      const spent = state.categories
        .filter((category) => category.group === group)
        .reduce((sum, category) => sum + category.spent, 0);
      return { group, planned, spent, share: state.income ? planned / state.income : 0 };
    });
  }

  function categoryStatus(category) {
    if (category.spent > category.planned) return { label: "Over", className: "over" };
    if (category.planned && category.spent / category.planned >= 0.85) return { label: "Watch", className: "watch" };
    return { label: "On track", className: "ok" };
  }

  function setIncome(value) {
    state.income = Math.max(0, Number(value) || 0);
    saveState();
  }

  function setPlanned(id, value) {
    const category = categoryById(id);
    if (!category) return;
    category.planned = Math.max(0, Number(value) || 0);
    saveState();
  }

  function addExpense(name, categoryId, amount) {
    const category = categoryById(categoryId);
    const cleanAmount = Math.max(0, Number(amount) || 0);
    if (!category || !name.trim() || cleanAmount <= 0) return false;
    category.spent += cleanAmount;
    state.transactions.unshift({
      id: "t" + Date.now(),
      name: name.trim(),
      category: categoryId,
      amount: cleanAmount,
      date: "Today"
    });
    saveState();
    return true;
  }

  function toggleBill(id) {
    const bill = state.bills.find((item) => item.id === id);
    if (!bill) return;
    bill.paid = !bill.paid;
    saveState();
  }

  function addGoalContribution(id, amount) {
    const goal = state.goals.find((item) => item.id === id);
    const cleanAmount = Math.max(0, Number(amount) || 0);
    if (!goal || cleanAmount <= 0) return false;
    goal.saved = Math.min(goal.target, goal.saved + cleanAmount);
    const savings = categoryById("savings");
    if (savings) savings.spent += cleanAmount;
    saveState();
    return true;
  }

  function setExtraDebt(value) {
    state.extraDebt = Math.max(0, Number(value) || 0);
    saveState();
  }

  function toggleReview(id) {
    const item = state.review.find((entry) => entry.id === id);
    if (!item) return;
    item.done = !item.done;
    saveState();
  }

  function applyScenario(name) {
    const scenario = BudgetScenarios[name];
    if (!scenario) return;
    const fresh = clone(BudgetData);
    fresh.income = scenario.income;
    fresh.categories.forEach((category) => {
      if (scenario.planned && scenario.planned[category.id] !== undefined) {
        category.planned = scenario.planned[category.id];
      }
      if (scenario.multipliers && scenario.multipliers[category.id] !== undefined) {
        category.planned = Math.round(category.planned * scenario.multipliers[category.id]);
      }
    });
    state = fresh;
    activeScenario = name;
    saveState();
  }

  function debtPlan(extraOverride) {
    const extra = extraOverride === undefined ? state.extraDebt : extraOverride;
    const debts = state.debts.map((debt) => ({ ...debt })).sort((a, b) => b.apr - a.apr);
    const basePayment = debts.reduce((sum, debt) => sum + debt.payment, 0);
    const monthlyPayment = basePayment + extra;
    let months = 0;
    let interest = 0;
    while (debts.some((debt) => debt.balance > 0) && months < 600) {
      months += 1;
      debts.forEach((debt) => {
        if (debt.balance <= 0) return;
        const monthlyInterest = debt.balance * (debt.apr / 100) / 12;
        interest += monthlyInterest;
        debt.balance += monthlyInterest;
      });
      let cash = monthlyPayment;
      debts.forEach((debt) => {
        if (debt.balance <= 0 || cash <= 0) return;
        const pay = Math.min(debt.balance, debt.payment, cash);
        debt.balance -= pay;
        cash -= pay;
      });
      for (const debt of debts) {
        if (cash <= 0) break;
        if (debt.balance <= 0) continue;
        const pay = Math.min(debt.balance, cash);
        debt.balance -= pay;
        cash -= pay;
      }
    }
    return { months, interest, monthlyPayment, basePayment };
  }

  function insights() {
    const t = totals();
    const groups = groupTotals();
    const needs = groups.find((group) => group.group === "Needs");
    const wants = groups.find((group) => group.group === "Wants");
    const plan = debtPlan();
    const baseline = debtPlan(0);
    return [
      {
        title: t.leftToAssign >= 0 ? money(t.leftToAssign) + " still unassigned" : money(Math.abs(t.leftToAssign)) + " over-assigned",
        body: t.leftToAssign >= 0
          ? "Give it a job before the month gives it one: roof repair first, then buffer."
          : "Trim wants or pause one goal contribution until the plan fits the income again."
      },
      {
        title: "Needs take " + percent(needs.share) + " of take-home",
        body: "That is high for a family budget, so the plan protects savings with automatic transfers on payday."
      },
      {
        title: "Extra debt payment saves about " + money(baseline.interest - plan.interest),
        body: "At " + money(state.extraDebt) + " extra each month, the cards and loan clear in about " + plan.months + " months."
      },
      {
        title: "Wants are only " + percent(wants.share),
        body: "Dining, subscriptions, and fun stay visible instead of leaking through small card payments."
      }
    ];
  }

  return {
    get state() { return state; },
    get activeFilter() { return activeFilter; },
    get activeScenario() { return activeScenario; },
    setFilter(value) { activeFilter = value; },
    resetState,
    money,
    moneyExact,
    percent,
    categoryById,
    totals,
    groupTotals,
    categoryStatus,
    setIncome,
    setPlanned,
    addExpense,
    toggleBill,
    addGoalContribution,
    setExtraDebt,
    toggleReview,
    applyScenario,
    debtPlan,
    insights
  };
})();
