// HearthLedger: hash-routed budget app wiring BudgetState, BudgetViews, and BudgetCharts into one page.
const BudgetApp = (() => {
  const routes = {
    overview: { title: "Overview", render: BudgetViews.overview },
    planner: { title: "Budget planner", render: BudgetViews.planner },
    calendar: { title: "Bills & goals", render: BudgetViews.calendar },
    review: { title: "Weekly review", render: BudgetViews.review }
  };

  function currentRoute() {
    const name = window.location.hash.replace("#", "");
    return routes[name] ? name : "overview";
  }

  function renderSidebar() {
    const t = BudgetState.totals();
    const bar = document.getElementById("sidebarAssignedBar");
    const text = document.getElementById("sidebarAssignedText");
    if (bar) bar.style.width = Math.min(100, Math.round(t.assignedShare * 100)) + "%";
    if (text) text.textContent = BudgetState.money(t.assigned) + " assigned · " + BudgetState.money(t.leftToAssign) + " left";
  }

  function render() {
    const route = currentRoute();
    document.getElementById("pageTitle").textContent = routes[route].title;
    Object.keys(routes).forEach((name) => {
      const page = document.getElementById("page-" + name);
      if (page) {
        page.classList.toggle("is-active", name === route);
        if (name === route) page.innerHTML = routes[name].render();
      }
    });
    document.querySelectorAll("[data-route-link]").forEach((link) => {
      link.classList.toggle("is-active", link.getAttribute("data-route-link") === route);
    });
    document.querySelectorAll("[data-scenario]").forEach((button) => {
      button.classList.toggle("is-active", button.getAttribute("data-scenario") === BudgetState.activeScenario);
    });
    renderSidebar();
  }

  function handleClick(event) {
    const filter = event.target.closest("[data-filter]");
    if (filter) {
      BudgetState.setFilter(filter.getAttribute("data-filter"));
      render();
      return;
    }
    const scenario = event.target.closest("[data-scenario]");
    if (scenario) {
      BudgetState.applyScenario(scenario.getAttribute("data-scenario"));
      render();
      return;
    }
    const goalAdd = event.target.closest("[data-goal-add]");
    if (goalAdd) {
      const id = goalAdd.getAttribute("data-goal-add");
      const input = document.querySelector(`[data-goal-amount="${id}"]`);
      if (input && BudgetState.addGoalContribution(id, input.value)) render();
      return;
    }
    if (event.target.id === "resetBudget") {
      BudgetState.resetState();
      render();
    }
  }

  function handleInput(event) {
    if (event.target.id === "incomeInput") {
      BudgetState.setIncome(event.target.value);
      render();
      const input = document.getElementById("incomeInput");
      if (input) {
        input.focus();
        input.setSelectionRange(input.value.length, input.value.length);
      }
      return;
    }
    const planned = event.target.closest("[data-plan-category]");
    if (planned) {
      BudgetState.setPlanned(planned.getAttribute("data-plan-category"), planned.value);
      render();
      const next = document.querySelector(`[data-plan-category="${planned.getAttribute("data-plan-category")}"]`);
      if (next) {
        next.focus();
        next.setSelectionRange(next.value.length, next.value.length);
      }
      return;
    }
    if (event.target.id === "extraDebt") {
      BudgetState.setExtraDebt(event.target.value);
      render();
      const slider = document.getElementById("extraDebt");
      if (slider) slider.focus();
    }
  }

  function handleChange(event) {
    const bill = event.target.closest("[data-bill-id]");
    if (bill) {
      BudgetState.toggleBill(bill.getAttribute("data-bill-id"));
      render();
      return;
    }
    const review = event.target.closest("[data-review-id]");
    if (review) {
      BudgetState.toggleReview(review.getAttribute("data-review-id"));
      render();
    }
  }

  function handleSubmit(event) {
    if (event.target.id !== "expenseForm") return;
    event.preventDefault();
    const form = new FormData(event.target);
    const added = BudgetState.addExpense(
      String(form.get("name") || ""),
      String(form.get("category") || ""),
      form.get("amount")
    );
    if (added) render();
  }

  function start() {
    window.addEventListener("hashchange", render);
    document.addEventListener("click", handleClick);
    document.addEventListener("input", handleInput);
    document.addEventListener("change", handleChange);
    document.addEventListener("submit", handleSubmit);
    render();
  }

  return { start };
})();

BudgetApp.start();
