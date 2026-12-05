async function loadItems() {
  const response = await fetch("/api/get-items");
  const items = await response.json();

  const list = document.getElementById("items-list");
  const totalEl = document.getElementById("total-calories");
  list.innerHTML = "";

  let total = 0;

  for (const item of items) {
    const cal = Number(item.calories) || 0;
    total += cal;
    const isGain = cal >= 0;
    const calText = isGain ? `Gain: +${cal} calories` : `Burn: ${cal} calories`;

    list.innerHTML += `
      <li>
        <div>
          <span>${item.title}</span>
          <p class="workout-calories ${isGain ? "gain" : "burn"}">${calText}</p>
        </div>
        <div class="workout-actions">
          <button class="btn-edit" onclick="editItem(${item.id}, '${item.title.replace(/'/g, "\\'")}', ${cal})">Edit</button>
          <button class="btn-delete" onclick="deleteItem(${item.id})">Delete</button>
        </div>
      </li>
    `;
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

  const title = titleInput.value.trim();
  const amount = parseInt(caloriesInput.value, 10);

  if (title === "" || Number.isNaN(amount) || amount <= 0) {
    alert("Please enter a workout or meal and a calorie amount greater than 0!");
    return;
  }

  const calories = gainCheckbox && gainCheckbox.checked ? amount : -amount;

  await fetch("/api/add-item", {
    method: "POST",
    body: JSON.stringify({ title: title, calories: calories }),
  });

  titleInput.value = "";
  caloriesInput.value = "";
  if (gainCheckbox) {
    gainCheckbox.checked = false;
  }
  loadItems();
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
  const newCalories = parseInt(newCalInput, 10);

  if (newCalInput === null || Number.isNaN(newCalories) || newCalories === 0) {
    alert("Please enter a non-zero number.");
    return;
  }

  await fetch("/api/update-item", {
    method: "POST",
    body: JSON.stringify({
      id: id,
      title: newTitle.trim(),
      calories: newCalories,
    }),
  });

  loadItems();
}

// DELETE: remove an entry
async function deleteItem(id) {
  if (!confirm("Are you sure you want to delete this?")) {
    return;
  }

  await fetch("/api/delete-item", {
    method: "POST",
    body: JSON.stringify({ id: id }),
  });

  loadItems();
}

// Show entries when the page opens
document.addEventListener("DOMContentLoaded", loadItems);