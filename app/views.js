const BudgetViews = (() => {
  const esc = BudgetCharts.escapeHtml;

  function kpiCards() {
    const state = BudgetState.state;
    const t = BudgetState.totals();
    return `
      <div class="kpi-grid" aria-label="Budget summary">
        <article class="kpi-card"><div class="label">Take-home pay</div><div class="value">${BudgetState.money(state.income)}</div><div class="detail">${esc(state.monthLabel)} household income</div></article>
        <article class="kpi-card good"><div class="label">Assigned</div><div class="value">${BudgetState.money(t.assigned)}</div><div class="detail">${BudgetState.percent(t.assignedShare)} of income has a job</div></article>
        <article class="kpi-card"><div class="label">Spent so far</div><div class="value">${BudgetState.money(t.spent)}</div><div class="detail">${BudgetState.money(t.remaining)} of the plan remains</div></article>
        <article class="kpi-card ${t.leftToAssign >= 0 ? "good" : "bad"}"><div class="label">Left to assign</div><div class="value">${BudgetState.money(t.leftToAssign)}</div><div class="detail">${t.leftToAssign >= 0 ? "Move it to a goal or buffer" : "Plan is over income"}</div></article>
        <article class="kpi-card good"><div class="label">Savings rate</div><div class="value">${BudgetState.percent(t.savingsRate)}</div><div class="detail">Savings, debt payoff, and buffer</div></article>
      </div>`;
  }

  function filterPills() {
    const filters = ["All", "Needs", "Wants", "Savings"];
    return `<div class="pill-row" role="group" aria-label="Category filter">${filters.map((filter) => `
      <button type="button" class="pill ${BudgetState.activeFilter === filter ? "active" : ""}" data-filter="${filter}">${filter}</button>`).join("")}</div>`;
  }

  function goalsList(limit) {
    const goals = BudgetState.state.goals.slice(0, limit || BudgetState.state.goals.length);
    return goals.map((goal) => `
      <div class="goal">
        <div class="goal-top"><strong>${esc(goal.name)}</strong><span class="amount positive">${BudgetState.money(goal.saved)}</span></div>
        ${BudgetCharts.progressBar(goal.saved, goal.target)}
        <small>${BudgetState.percent(goal.target ? goal.saved / goal.target : 0)} of ${BudgetState.money(goal.target)} · ${esc(goal.note)}</small>
      </div>`).join("");
  }

  function transactionsList(limit) {
    const state = BudgetState.state;
    return `<ul class="list">${state.transactions.slice(0, limit || 6).map((transaction) => {
      const category = BudgetState.categoryById(transaction.category);
      return `<li class="list-item"><span><strong>${esc(transaction.name)}</strong><small>${esc(transaction.date)} · ${esc(category ? category.name : "Other")}</small></span><span class="amount negative">-${BudgetState.moneyExact(transaction.amount)}</span></li>`;
    }).join("")}</ul>`;
  }

  function overview() {
    const state = BudgetState.state;
    const t = BudgetState.totals();
    const groups = BudgetState.groupTotals();
    return `
      ${kpiCards()}
      <div class="grid-2">
        <section class="card">
          <div class="card-head"><div><h2>Where the month goes</h2><p>Planned categories against spending so far.</p></div>${filterPills()}</div>
          <div class="category-list">${BudgetCharts.categoryBars(state.categories, BudgetState.activeFilter)}</div>
        </section>
        <aside class="card">
          <div class="card-head"><div><h2>Allocation</h2><p>Needs, wants, savings, and money still waiting for a job.</p></div></div>
          ${BudgetCharts.donut(groups, state.income, t.assigned)}
          <div class="callout" style="margin-top:16px"><strong>${BudgetState.money(t.unpaidTotal)} in bills still due</strong><p>${t.unpaidCount} unpaid bills are listed before the next payday cycle.</p></div>
        </aside>
      </div>
      <div class="grid-3" style="margin-top:16px">
        <section class="card"><div class="card-head"><div><h2>Next bills</h2><p>Due dates that need cash ready.</p></div><a class="pill" href="#calendar">Open bills</a></div>${BudgetCharts.cashflowStrip(state.bills)}</section>
        <section class="card"><div class="card-head"><div><h2>Goals</h2><p>Progress toward planned spending.</p></div><a class="pill" href="#calendar">Add money</a></div>${goalsList(3)}</section>
        <section class="card"><div class="card-head"><div><h2>Recent spending</h2><p>Latest household transactions.</p></div><a class="pill" href="#planner">Add expense</a></div>${transactionsList(5)}</section>
      </div>`;
  }

  function planner() {
    const state = BudgetState.state;
    const t = BudgetState.totals();
    const groups = BudgetState.groupTotals();
    const rows = state.categories.map((category) => {
      const status = BudgetState.categoryStatus(category);
      const left = category.planned - category.spent;
      return `<tr>
        <td><strong>${esc(category.name)}</strong><br><small>${esc(category.group)}</small></td>
        <td><input type="number" min="0" step="10" value="${category.planned}" data-plan-category="${category.id}" aria-label="Planned amount for ${esc(category.name)}"></td>
        <td>${BudgetState.money(category.spent)}</td>
        <td>${left >= 0 ? BudgetState.money(left) + " left" : BudgetState.money(Math.abs(left)) + " over"}</td>
        <td><span class="status ${status.className}">${status.label}</span></td>
      </tr>`;
    }).join("");
    return `
      ${kpiCards()}
      <div class="planner-grid">
        <section class="card planner-controls">
          <div class="card-head"><div><h2>Plan the month</h2><p>Change income or category plans and every total updates.</p></div></div>
          <div class="form-grid">
            <div class="field"><label for="incomeInput">Monthly take-home pay</label><input id="incomeInput" type="number" min="0" step="10" value="${state.income}"></div>
            <div class="callout ${t.leftToAssign < 0 ? "warn" : ""}"><strong>${BudgetState.money(t.leftToAssign)} left to assign</strong><p>Needs ${BudgetState.percent(groups[0].share)}, wants ${BudgetState.percent(groups[1].share)}, savings ${BudgetState.percent(groups[2].share)} of take-home pay.</p></div>
            <form id="expenseForm" class="form-grid">
              <h3>Add an expense</h3>
              <div class="field"><label for="expenseName">What was it?</label><input id="expenseName" name="name" required placeholder="School shoes"></div>
              <div class="field"><label for="expenseCategory">Category</label><select id="expenseCategory" name="category">${state.categories.map((category) => `<option value="${category.id}">${esc(category.name)}</option>`).join("")}</select></div>
              <div class="field"><label for="expenseAmount">Amount</label><input id="expenseAmount" name="amount" type="number" min="0.01" step="0.01" required placeholder="42.50"></div>
              <button class="primary-button" type="submit">Add expense</button>
            </form>
          </div>
        </section>
        <section class="card">
          <div class="card-head"><div><h2>Category plan</h2><p>Planned amounts are editable; spent amounts come from the ledger.</p></div></div>
          <table class="table"><thead><tr><th>Category</th><th>Planned</th><th>Spent</th><th>Remaining</th><th>Status</th></tr></thead><tbody>${rows}</tbody></table>
        </section>
      </div>`;
  }

  function calendar() {
    const state = BudgetState.state;
    const t = BudgetState.totals();
    const plan = BudgetState.debtPlan();
    const baseline = BudgetState.debtPlan(0);
    const bills = state.bills.map((bill) => `
      <label class="check-row">
        <input type="checkbox" data-bill-id="${bill.id}" ${bill.paid ? "checked" : ""}>
        <span><strong>${esc(bill.name)}</strong><small>Due ${esc(bill.due)} · ${bill.autopay ? "autopay on" : "manual payment"} · <span class="${bill.paid ? "paid" : "due"}">${bill.paid ? "paid" : "due"}</span></small></span>
        <span class="amount ${bill.paid ? "positive" : "negative"}">${BudgetState.money(bill.amount)}</span>
      </label>`).join("");
    const goals = state.goals.map((goal) => `
      <div class="goal">
        <div class="goal-top"><strong>${esc(goal.name)}</strong><span class="amount positive">${BudgetState.money(goal.saved)} / ${BudgetState.money(goal.target)}</span></div>
        ${BudgetCharts.progressBar(goal.saved, goal.target)}
        <small>${esc(goal.note)} · planned ${BudgetState.money(goal.monthly)} a month</small>
        <div style="display:flex;gap:8px;margin-top:10px"><input type="number" min="1" step="5" value="25" data-goal-amount="${goal.id}" aria-label="Contribution for ${esc(goal.name)}" style="width:110px;border:1px solid #d8c9ad;border-radius:10px;padding:9px"><button type="button" class="secondary-button" data-goal-add="${goal.id}">Add</button></div>
      </div>`).join("");
    const debts = state.debts.map((debt) => `
      <div class="debt-card"><h3>${esc(debt.name)}</h3><p style="margin:0;color:var(--muted)">${BudgetState.money(debt.balance)} at ${debt.apr}% APR · ${BudgetState.money(debt.payment)} monthly payment</p></div>`).join("");
    return `
      ${kpiCards()}
      <div class="grid-3">
        <section class="card"><div class="card-head"><div><h2>Bills &amp; due dates</h2><p>Tick a bill when it is paid.</p></div><span class="pill">${BudgetState.money(t.unpaidTotal)} due</span></div>${bills}</section>
        <section class="card"><div class="card-head"><div><h2>Savings goals</h2><p>Add a contribution and watch progress move.</p></div></div>${goals}</section>
        <section class="card">
          <div class="card-head"><div><h2>Debt payoff</h2><p>Highest APR is paid first.</p></div></div>
          <div class="form-grid">${debts}
            <div class="field"><label for="extraDebt">Extra monthly payment: <span id="extraDebtLabel">${BudgetState.money(state.extraDebt)}</span></label><input id="extraDebt" type="range" min="0" max="600" step="25" value="${state.extraDebt}"></div>
            <div class="callout"><div class="big-number">${plan.months} months</div><p>Debt-free estimate at ${BudgetState.money(plan.monthlyPayment)} a month. Interest saved versus minimums: about ${BudgetState.money(baseline.interest - plan.interest)}.</p></div>
          </div>
        </section>
      </div>`;
  }

  function review() {
    const state = BudgetState.state;
    const t = BudgetState.totals();
    const insights = BudgetState.insights();
    const checks = state.review.map((item) => `
      <label class="check-row"><input type="checkbox" data-review-id="${item.id}" ${item.done ? "checked" : ""}><span><strong>${esc(item.title)}</strong><small>${esc(item.detail)}</small></span></label>`).join("");
    return `
      ${kpiCards()}
      <div class="insight-grid">${insights.map((insight) => `<article class="insight"><strong>${esc(insight.title)}</strong><p>${esc(insight.body)}</p></article>`).join("")}</div>
      <div class="grid-2" style="margin-top:16px">
        <section class="card"><div class="card-head"><div><h2>Weekly money check-in</h2><p>${t.reviewDone} of ${state.review.length} actions done.</p></div><span class="pill">${BudgetState.percent(state.review.length ? t.reviewDone / state.review.length : 0)} ready</span></div>${checks}</section>
        <section class="card"><div class="card-head"><div><h2>Recent spending</h2><p>Use the ledger to spot drift early.</p></div><a class="pill" href="#planner">Open planner</a></div>${transactionsList(8)}<div class="callout" style="margin-top:14px"><strong>Next best move</strong><p>Assign the leftover money, confirm the Dec 1 mortgage autopay, and keep groceries under the remaining ${BudgetState.money(Math.max(0, BudgetState.categoryById("groceries").planned - BudgetState.categoryById("groceries").spent))}.</p></div></section>
      </div>`;
  }

  return { overview, planner, calendar, review };
})();
