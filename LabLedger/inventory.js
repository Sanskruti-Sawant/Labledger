import { daysOverdue } from "./dates.js";

export function inventoryFilters(rows, today) {
  const onLoan = row => Boolean(row.currentLoan);
  const overdue = row => daysOverdue(row.currentLoan, today) > 0;
  const loans = rows.filter(onLoan).length;
  return [
    { label: "All equipment", matches: () => true, count: rows.length },
    { label: "Available", matches: row => !onLoan(row), count: rows.length - loans },
    { label: "On loan", matches: onLoan, count: loans },
    { label: "Overdue", matches: overdue, count: rows.filter(overdue).length },
  ];
}
