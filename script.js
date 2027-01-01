
const entryForm = document.getElementById("entry-form");
const titleInput = document.getElementById("title");
const amountInput = document.getElementById("amount");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");

const titleError = document.getElementById("title-error");
const amountError = document.getElementById("amount-error");
const dateError = document.getElementById("date-error");

const entryList = document.getElementById("entry-list");
const emptyState = document.getElementById("empty-state");
const searchInput = document.getElementById("search-input");
const filterCategory = document.getElementById("filter-category");

const totalAmountEl = document.getElementById("total-amount");
const totalCountEl = document.getElementById("total-count");
const completedCountEl = document.getElementById("completed-count");

// Load saved items from localStorage or start empty
let entries = JSON.parse(localStorage.getItem("taskflow_entries")) || [];

// Set today's date as default
dateInput.valueAsDate = new Date();

function saveEntries() {
  localStorage.setItem("taskflow_entries", JSON.stringify(entries));
}

function validateForm() {
  let isValid = true;
  titleError.textContent = "";
  amountError.textContent = "";
  dateError.textContent = "";

  const title = titleInput.value.trim();
  const amount = amountInput.value.trim();
  const date = dateInput.value;

  if (title.length < 2) {
    titleError.textContent = "Please enter at least 2 characters.";
    isValid = false;
  }

  if (amount !== "" && Number(amount) < 0) {
    amountError.textContent = "Amount cannot be negative.";
    isValid = false;
  }

  if (!date) {
    dateError.textContent = "Please select a valid date.";
    isValid = false;
  }

  return isValid;
}

function updateSummary() {
  const totalSpent = entries.reduce((sum, item) => sum + item.amount, 0);
  const completedTotal = entries.filter((item) => item.completed).length;

  totalAmountEl.textContent = `₹${totalSpent.toFixed(2)}`;
  totalCountEl.textContent = entries.length;
  completedCountEl.textContent = completedTotal;
}

function renderEntries() {
  const query = searchInput.value.trim().toLowerCase();
  const selectedCategory = filterCategory.value;

  const filtered = entries.filter((item) => {
    const matchesSearch = item.title.toLowerCase().includes(query);
    const matchesCategory =
      selectedCategory === "All" || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  entryList.innerHTML = "";
  emptyState.style.display = filtered.length === 0 ? "block" : "none";

  filtered.forEach((item) => {
    const li = document.createElement("li");
    li.className = `entry-item ${item.completed ? "done" : ""}`;
    li.dataset.id = item.id;

    li.innerHTML = `
      <div class="entry-info">
        <input type="checkbox" class="toggle-check" ${item.completed ? "checked" : ""} />
        <div>
          <span class="entry-title">${escapeHTML(item.title)}</span>
          <span class="entry-meta">${item.category} • ${item.date}</span>
        </div>
      </div>
      <div class="entry-actions">
        <span class="entry-amount">₹${item.amount.toFixed(2)}</span>
        <button type="button" class="btn-delete">Delete</button>
      </div>
    `;

    entryList.appendChild(li);
  });

  updateSummary();
}

// Prevent basic HTML injection when rendering user text
function escapeHTML(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

entryForm.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!validateForm()) return;

  const newEntry = {
    id: Date.now().toString(),
    title: titleInput.value.trim(),
    amount: amountInput.value === "" ? 0 : parseFloat(amountInput.value),
    category: categoryInput.value,
    date: dateInput.value,
    completed: false,
  };

  entries.unshift(newEntry);
  saveEntries();
  renderEntries();

  titleInput.value = "";
  amountInput.value = "";
  dateInput.valueAsDate = new Date();
});

// Event delegation for toggle and delete buttons
entryList.addEventListener("click", (e) => {
  const parentItem = e.target.closest(".entry-item");
  if (!parentItem) return;

  const id = parentItem.dataset.id;

  if (e.target.classList.contains("toggle-check")) {
    entries = entries.map((item) =>
      item.id === id ? { ...item, completed: !item.completed } : item
    );
    saveEntries();
    renderEntries();
  }

  if (e.target.classList.contains("btn-delete")) {
    entries = entries.filter((item) => item.id !== id);
    saveEntries();
    renderEntries();
  }
});

searchInput.addEventListener("input", renderEntries);
filterCategory.addEventListener("change", renderEntries);

// Initial render on page load
renderEntries();
