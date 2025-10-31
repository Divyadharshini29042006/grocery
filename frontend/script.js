const API_URL = 'http://localhost:5000/api/shopping';
const form = document.getElementById('shoppingForm');
const list = document.getElementById('shoppingList');

// ✅ Filter dropdown elements
const filterCategory = document.getElementById('filterCategory');
const filterStatus = document.getElementById('filterStatus');

// ✅ Store all items globally
let allItems = [];

window.onload = loadItems;

// CREATE
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const item = {
    itemName: form.itemName.value,
    quantity: form.quantity.value,
    category: form.category.value,
    status: 'Pending'
  };

  await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(item)
  });

  form.reset();
  loadItems();
});

// READ
async function loadItems() {
  const res = await fetch(API_URL);
  const data = await res.json();

  allItems = data;
  applyFilters();  // ✅ Apply filters after loading
}

// ✅ Display items (unchanged)
function displayItems(items) {
  list.innerHTML = '';

  items.forEach(item => {
    const row = document.createElement('tr');
    if (item.status === 'Bought') row.classList.add('bought');

    row.innerHTML = `
      <td>${item.itemName}</td>
      <td>
        <span class="quantity-text">${item.quantity}</span>
        <input type="number" class="edit-quantity" style="display:none;" value="${item.quantity}">
      </td>
      <td>${item.category}</td>
      <td>
        <select class="status-select">
          <option value="Pending" ${item.status === 'Pending' ? 'selected' : ''}>Pending</option>
          <option value="Bought" ${item.status === 'Bought' ? 'selected' : ''}>Bought</option>
        </select>
      </td>
      <td>
        <button class="action-btn edit-btn" ${item.status === 'Bought' ? 'disabled' : ''} onclick="editItem('${item._id}', this)">Edit</button>
        <button class="action-btn delete-btn" onclick="deleteItem('${item._id}')">Delete</button>
      </td>
    `;

    // ✅ Update status and disable/enable edit button dynamically
    const statusSelect = row.querySelector('.status-select');
    const editButton = row.querySelector('.edit-btn');

    statusSelect.addEventListener('change', (e) => {
      const newStatus = e.target.value;
      updateItem(item._id, { status: newStatus });

      // Disable Edit button if status changed to Bought
      if (newStatus === 'Bought') {
        editButton.disabled = true;
      } else {
        editButton.disabled = false;
      }
    });

    list.appendChild(row);
  });
}


// ✅ New: Apply both filters together
function applyFilters() {
  const selectedCategory = filterCategory.value;
  const selectedStatus = filterStatus.value;

  let filtered = allItems;

  if (selectedCategory !== 'All') {
    filtered = filtered.filter(item => item.category === selectedCategory);
  }

  if (selectedStatus !== 'All') {
    filtered = filtered.filter(item => item.status === selectedStatus);
  }

  displayItems(filtered);
}

// ✅ Listen to both filters
filterCategory.addEventListener('change', applyFilters);
filterStatus.addEventListener('change', applyFilters);

// UPDATE
async function updateItem(id, updatedFields) {
  await fetch(`${API_URL}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updatedFields)
  });
  loadItems();
}

// EDIT
function editItem(id, btn) {
  const row = btn.closest('tr');
  const quantityText = row.querySelector('.quantity-text');
  const quantityInput = row.querySelector('.edit-quantity');

  if (btn.textContent === 'Edit') {
    quantityText.style.display = 'none';
    quantityInput.style.display = 'inline-block';
    btn.textContent = 'Save';
  } else {
    const newQuantity = quantityInput.value;
    updateItem(id, { quantity: newQuantity });
    btn.textContent = 'Edit';
  }
}

// DELETE
async function deleteItem(id) {
  await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
  loadItems();
}
