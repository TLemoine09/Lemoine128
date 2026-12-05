async function loadItems() {
  const list = document.getElementById("items-list");
  const totalEl = document.getElementById("total-calories");
  if (!list) return;

  const response = await fetch("/api/get-items");
  if (!response.ok) {
    console.error("Failed to load items:", response.status);
    return;
  }

  const items = await response.json();
  list.innerHTML = "";

  let total = 0;

  for (const item of items) {
    const cal = Number(item.calories) || 0;
    total += cal;
    const isGain = cal >= 0;
    const calText = isGain ? `Gain: +${cal} calories` : `Burn: ${cal} calories`;

    const li = document.createElement("li");

    const infoDiv = document.createElement("div");
    const titleSpan = document.createElement("span");
    titleSpan.textContent = item.title;

    const calP = document.createElement("p");
    calP.className = `workout-calories ${isGain ? "gain" : "burn"}`;
    calP.textContent = calText;

    infoDiv.appendChild(titleSpan);
    infoDiv.appendChild(calP);

    const actionsDiv = document.createElement("div");
    actionsDiv.className = "workout-actions";

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "btn-edit";
    editBtn.textContent = "Edit";
    editBtn.addEventListener("click", () => editItem(item.id, item.title, cal));

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "btn-delete";
    deleteBtn.textContent = "Delete";
    deleteBtn.addEventListener("click", () => deleteItem(item.id));

    actionsDiv.appendChild(editBtn);
    actionsDiv.appendChild(deleteBtn);

    li.appendChild(infoDiv);
    li.appendChild(actionsDiv);
    list.appendChild(li);
  }

  if (totalEl) {
    totalEl.textContent = total > 0 ? `+${total}` : String(total);
  }
}

// CREATE: add a new entry using the inputs on the page
async function addItem() {
  const titleInput = document.getElementById("workout-title");
  const caloriesInput = document.getElementById("workout-calories");
  const gainCheckbox = document.getElementById("gain-weight");

  if (!titleInput || !caloriesInput) return;

  const title = titleInput.value.trim();
  const amount = parseInt(caloriesInput.value, 10);

  if (title === "" || Number.isNaN(amount) || amount <= 0) {
    alert("Please enter a workout or meal and a calorie amount greater than 0!");
    return;
  }

  const calories = gainCheckbox && gainCheckbox.checked ? amount : -amount;

  const response = await fetch("/api/add-item", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title: title, calories: calories }),
  });

  if (!response.ok) {
    const errText = await response.text();
    console.error("Failed to add item:", response.status, errText);
    return;
  }

  titleInput.value = "";
  caloriesInput.value = "";
  if (gainCheckbox) {
    gainCheckbox.checked = false;
  }

  await loadItems();
}

// UPDATE: ask for a new title and calories, then save them
async function editItem(id, currentTitle, currentCalories) {
  const newTitle = prompt("Enter the new workout or meal:", currentTitle);
  if (newTitle === null || newTitle.trim() === "") {
    return;
  }

  const newCalInput = prompt(
    "Enter new calories (negative for burn, positive for gain):",
    currentCalories
  );
  if (newCalInput === null) {
    return;
  }

  const newCalories = parseInt(newCalInput, 10);
  if (Number.isNaN(newCalories) || newCalories === 0) {
    alert("Please enter a non-zero number.");
    return;
  }

  const response = await fetch("/api/update-item", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      id: id,
      title: newTitle.trim(),
      calories: newCalories,
    }),
  });

  if (!response.ok) {
    console.error("Failed to update item:", response.status);
    return;
  }

  await loadItems();
}

// DELETE: remove an entry
async function deleteItem(id) {
  if (!confirm("Are you sure you want to delete this?")) {
    return;
  }

  const response = await fetch("/api/delete-item", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id: id }),
  });

  if (!response.ok) {
    console.error("Failed to delete item:", response.status);
    return;
  }

  await loadItems();
}

// Show entries when the page opens
document.addEventListener("DOMContentLoaded", loadItems);