const BudgetCharts = (() => {
  const groupColors = {
    Needs: "#176b4d",
    Wants: "#d97706",
    Savings: "#2563eb",
    Unassigned: "#d8c9ad"
  };

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function donut(groups, income, assigned) {
    const slices = groups.map((group) => ({
      label: group.group,
      value: group.planned,
      color: groupColors[group.group]
    }));
    const unassigned = Math.max(0, income - assigned);
    if (unassigned > 0) slices.push({ label: "Unassigned", value: unassigned, color: groupColors.Unassigned });
    const total = slices.reduce((sum, slice) => sum + slice.value, 0) || 1;
    const radius = 74;
    const circumference = 2 * Math.PI * radius;
    let offset = 0;
    const circles = slices.map((slice) => {
      const length = (slice.value / total) * circumference;
      const circle = `<circle cx="95" cy="95" r="${radius}" fill="none" stroke="${slice.color}" stroke-width="26" stroke-dasharray="${length.toFixed(2)} ${(circumference - length).toFixed(2)}" stroke-dashoffset="${(-offset).toFixed(2)}" transform="rotate(-90 95 95)"></circle>`;
      offset += length;
      return circle;
    }).join("");
    const legend = slices.map((slice) => `
      <div class="legend-row">
        <span class="swatch" style="background:${slice.color}"></span>
        <span>${escapeHtml(slice.label)}</span>
        <strong>${BudgetState.money(slice.value)}</strong>
      </div>`).join("");
    return `
      <div class="allocation-wrap">
        <svg class="donut" viewBox="0 0 190 190" role="img" aria-label="Budget allocation donut chart">
          <circle cx="95" cy="95" r="${radius}" fill="none" stroke="#eee3cf" stroke-width="26"></circle>
          ${circles}
          <text x="95" y="90" text-anchor="middle" font-size="15" font-weight="800" fill="#68736a">ASSIGNED</text>
          <text x="95" y="116" text-anchor="middle" font-size="24" font-weight="900" fill="#17231d">${BudgetState.percent(income ? assigned / income : 0)}</text>
        </svg>
        <div class="legend">${legend}</div>
      </div>`;
  }

  function categoryBars(categories, filter) {
    const visible = categories.filter((category) => filter === "All" || category.group === filter);
    return visible.map((category) => {
      const ratio = category.planned ? category.spent / category.planned : 0;
      const width = Math.min(100, Math.round(ratio * 100));
      const status = BudgetState.categoryStatus(category);
      const fillClass = status.className === "over" ? "over" : status.className === "watch" ? "near" : "";
      const left = category.planned - category.spent;
      return `
        <div class="category-row">
          <div>
            <div class="category-name">${escapeHtml(category.name)}</div>
            <div class="category-sub">${escapeHtml(category.note)}</div>
            <div class="bar-track"><div class="bar-fill ${fillClass}" style="width:${width}%"></div></div>
          </div>
          <div class="category-amount">${BudgetState.money(category.spent)}<span>of ${BudgetState.money(category.planned)} · ${left >= 0 ? BudgetState.money(left) + " left" : BudgetState.money(Math.abs(left)) + " over"}</span></div>
        </div>`;
    }).join("");
  }

  function progressBar(saved, target) {
    const width = target ? Math.min(100, Math.round((saved / target) * 100)) : 0;
    return `<div class="progress" aria-hidden="true"><span style="width:${width}%"></span></div>`;
  }

  function cashflowStrip(bills) {
    const upcoming = bills.filter((bill) => !bill.paid).slice(0, 4);
    if (!upcoming.length) return `<div class="callout"><strong>All listed bills are paid.</strong><p>The next cash-flow check can focus on goals and debt.</p></div>`;
    return `<ul class="list">${upcoming.map((bill) => `
      <li class="list-item">
        <span><strong>${escapeHtml(bill.name)}</strong><small>Due ${escapeHtml(bill.due)}${bill.autopay ? " · autopay" : " · manual pay"}</small></span>
        <span class="amount negative">${BudgetState.money(bill.amount)}</span>
      </li>`).join("")}</ul>`;
  }

  return { donut, categoryBars, progressBar, cashflowStrip, escapeHtml };
})();
