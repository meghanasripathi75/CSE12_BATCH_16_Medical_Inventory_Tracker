// Medical Inventory Tracker
// Data is stored in this browser using localStorage.

const STORAGE_KEY = "medicalInventoryItems";
let inventory = loadItems();

function loadItems() {
    try {
        const savedItems = localStorage.getItem(STORAGE_KEY);
        return savedItems ? JSON.parse(savedItems) : [];
    } catch (error) {
        console.error("Could not read saved inventory:", error);
        return [];
    }
}

function saveItems() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(inventory));
}

function addItem() {
    const nameInput = document.getElementById("name");
    const categoryInput = document.getElementById("category");
    const quantityInput = document.getElementById("qty");
    const minimumInput = document.getElementById("min");
    const expiryInput = document.getElementById("expiry");

    const name = nameInput.value.trim();
    const category = categoryInput.value.trim();
    const quantity = Number(quantityInput.value);
    const minimum = Number(minimumInput.value);
    const expiry = expiryInput.value;

    if (!name || !category || quantityInput.value === "" ||
        minimumInput.value === "" || !expiry) {
        alert("Please fill in all fields.");
        return;
    }

    if (!Number.isInteger(quantity) || quantity < 0 ||
        !Number.isInteger(minimum) || minimum < 0) {
        alert("Quantity and minimum stock must be whole numbers of 0 or more.");
        return;
    }

    inventory.push({
        id: Date.now(),
        name,
        category,
        quantity,
        minimum,
        expiry
    });

    saveItems();
    displayItems();

    nameInput.value = "";
    categoryInput.value = "";
    quantityInput.value = "";
    minimumInput.value = "";
    expiryInput.value = "";
    nameInput.focus();
}

function deleteItem(id) {
    if (!confirm("Are you sure you want to delete this item?")) {
        return;
    }

    inventory = inventory.filter(item => item.id !== id);
    saveItems();
    displayItems();
}

function displayItems() {
    const list = document.getElementById("list");
    const searchTerm = document.getElementById("search").value
        .trim().toLowerCase();

    const filteredItems = inventory.filter(item =>
        item.name.toLowerCase().includes(searchTerm) ||
        item.category.toLowerCase().includes(searchTerm)
    );

    list.innerHTML = "";

    if (filteredItems.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");
        cell.colSpan = 6;
        cell.className = "empty-row";
        cell.textContent = inventory.length === 0
            ? "No inventory items added yet."
            : "No matching items found.";
        row.appendChild(cell);
        list.appendChild(row);
    } else {
        filteredItems.forEach(item => {
            const row = document.createElement("tr");

            addCell(row, item.name);
            addCell(row, item.category);

            const quantityCell = addCell(row, item.quantity);
            if (item.quantity <= item.minimum) {
                quantityCell.className = "low-stock";
            }

            addCell(row, item.minimum);
            addCell(row, formatDate(item.expiry));

            const actionCell = document.createElement("td");
            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete";
            deleteButton.className = "delete-btn";
            deleteButton.addEventListener("click", () => deleteItem(item.id));
            actionCell.appendChild(deleteButton);
            row.appendChild(actionCell);

            list.appendChild(row);
        });
    }

    updateDashboard();
}

function addCell(row, value) {
    const cell = document.createElement("td");
    // textContent prevents entered text from being interpreted as HTML.
    cell.textContent = value;
    row.appendChild(cell);
    return cell;
}

function formatDate(dateString) {
    if (!dateString) return "";
    const parts = dateString.split("-");
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

function updateDashboard() {
    document.getElementById("total").textContent = inventory.length;

    const totalQuantity = inventory.reduce(
        (sum, item) => sum + item.quantity, 0
    );
    document.getElementById("quantity").textContent = totalQuantity;

    const lowStockCount = inventory.filter(
        item => item.quantity <= item.minimum
    ).length;
    document.getElementById("low").textContent = lowStockCount;
}

// Display saved items when the page opens.
displayItems();
