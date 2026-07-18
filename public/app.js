const form = document.getElementById('plan-form');
const submitBtn = document.getElementById('submit-btn');
const formError = document.getElementById('form-error');
const results = document.getElementById('results');
const statusMessage = document.getElementById('status-message');
const resultsContent = document.getElementById('results-content');
const mealsGrid = document.getElementById('meals-grid');
const groceryTableBody = document.querySelector('#grocery-table tbody');
const substitutionsList = document.getElementById('substitutions-list');
const budgetSummary = document.getElementById('budget-summary');

function parsePantryItems(raw) {
  return raw
    .split(',')
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
}

function setLoading(isLoading) {
  submitBtn.disabled = isLoading;
  results.setAttribute('aria-busy', String(isLoading));
  statusMessage.textContent = isLoading ? 'Generating your plan…' : '';
}

function renderMeal(container, label, meal) {
  const card = document.createElement('article');
  card.className = 'meal-card';
  card.innerHTML = `
    <h3>${label}: ${escapeHtml(meal.name)}</h3>
    <p>${escapeHtml(meal.description)}</p>
    <p><strong>Prep time:</strong> ${Number(meal.prepTimeMinutes)} min</p>
    <p><strong>Ingredients:</strong> ${meal.ingredients.map(escapeHtml).join(', ')}</p>
  `;
  container.appendChild(card);
}

function escapeHtml(value) {
  const div = document.createElement('div');
  div.textContent = String(value);
  return div.innerHTML;
}

function renderResults(plan) {
  mealsGrid.innerHTML = '';
  renderMeal(mealsGrid, 'Breakfast', plan.meals.breakfast);
  renderMeal(mealsGrid, 'Lunch', plan.meals.lunch);
  renderMeal(mealsGrid, 'Dinner', plan.meals.dinner);

  groceryTableBody.innerHTML = '';
  for (const entry of plan.groceryList) {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${escapeHtml(entry.item)}</td>
      <td>${escapeHtml(entry.quantity)}</td>
      <td>${Number(entry.estimatedCost).toFixed(2)}</td>
    `;
    groceryTableBody.appendChild(row);
  }

  substitutionsList.innerHTML = '';
  for (const sub of plan.substitutions) {
    const li = document.createElement('li');
    li.textContent = `${sub.original} → ${sub.substitute}: ${sub.reason}`;
    substitutionsList.appendChild(li);
  }

  const verdict = plan.budget.isFeasible ? 'within budget' : 'over budget';
  budgetSummary.textContent =
    `Estimated total: ${plan.budget.estimatedTotalCost.toFixed(2)} (${verdict}). ${plan.budget.notes}`;

  resultsContent.hidden = false;
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  formError.textContent = '';
  resultsContent.hidden = true;

  const formData = new FormData(form);
  const payload = {
    dietaryPreferences: formData.get('dietaryPreferences')?.toString().trim() || undefined,
    budget: Number(formData.get('budget')),
    currency: formData.get('currency')?.toString().trim() || 'INR',
    servings: Number(formData.get('servings')),
    timeAvailableMinutes: Number(formData.get('timeAvailableMinutes')),
    pantryItems: parsePantryItems(formData.get('pantryItems')?.toString() || ''),
  };

  setLoading(true);
  try {
    const response = await fetch('/api/plan', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const data = await response.json();

    if (!response.ok) {
      formError.textContent = data.error || 'Something went wrong. Please try again.';
      return;
    }

    renderResults(data);
  } catch {
    formError.textContent = 'Could not reach the server. Check your connection and try again.';
  } finally {
    setLoading(false);
  }
});
