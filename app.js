const appId = "grocery-list-app-geefcbl";
const app = new Realm.App({ id: appId });
let user;
let itemsCollection;

// --- DOM Elements ---
const loginContainer = document.getElementById("login-container");
const appContainer = document.getElementById("app-container");
const loginForm = document.getElementById("login-form");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const loginError = document.getElementById("login-error");
const logoutButton = document.getElementById("logout-button");

// --- SVG Icon ---
const trashIconSVG = `
    <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
        <path d="M10 12V17" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path>
        <path d="M14 12V17" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path>
        <path d="M4 7H20" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path>
        <path d="M6 10V18C6 19.6569 7.34315 21 9 21H15C16.6569 21 18 19.6569 18 18V10" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path>
        <path d="M9 5C9 3.89543 9.89543 3 11 3H13C14.1046 3 15 3.89543 15 5V7H9V5Z" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path>
    </svg>
`;

// --- App Initialization ---
async function initializeApp() {
    loginContainer.style.display = "none";
    appContainer.style.display = "block";
    const mongodb = user.mongoClient("mongodb-atlas");
    itemsCollection = mongodb.db("groceryDB").collection("items");
    loadGroceryList();
}

// --- Login & Logout ---
async function handleLogin(e) {
    e.preventDefault();
    loginError.textContent = "";
    try {
        const credentials = Realm.Credentials.emailPassword(emailInput.value, passwordInput.value);
        user = await app.logIn(credentials);
        if (user) {
            initializeApp();
        }
    } catch (err) {
        console.error("Login failed", err);
        loginError.textContent = "Invalid email or password. Please try again.";
    }
}

async function handleLogout() {
    await app.currentUser?.logOut();
    user = null;
    itemsCollection = null;
    appContainer.style.display = "none";
    loginContainer.style.display = "block";
    emailInput.value = "";
    passwordInput.value = "";
}

// --- Grocery List Functions ---
async function loadGroceryList() {
    // ... (This function remains exactly the same as before) ...
    try {
        const items = await itemsCollection.find({}, { sort: { _id: -1 } });
        const listElement = document.getElementById("grocery-list");
        listElement.innerHTML = "";

        items.forEach(item => {
            const listItem = document.createElement("li");
            listItem.innerHTML = `
                <div class="item-details">
                    <span>${item.name}</span>
                    <div class="added-by">Added by: ${item.addedBy}</div>
                </div>
                <button class="delete-button" data-id="${item._id}">
                    ${trashIconSVG}
                </button>
            `;
            listElement.appendChild(listItem);
        });
    } catch (err) {
        console.error("Failed to load list", err);
    }
}

document.getElementById("add-button").addEventListener("click", async () => {
    // ... (This function remains exactly the same as before) ...
    const itemInput = document.getElementById("grocery-item");
    const itemName = itemInput.value.trim();
    const userSelect = document.getElementById("user");
    const addedBy = userSelect.value;

    if (itemName) {
        try {
            await itemsCollection.insertOne({
                name: itemName,
                addedBy: addedBy,
                createdAt: new Date()
            });
            itemInput.value = "";
            itemInput.focus();
            loadGroceryList();
        } catch (err) {
            console.error("Failed to add item", err);
        }
    }
});

document.getElementById("grocery-list").addEventListener("click", async (event) => {
    // ... (This function remains exactly the same as before) ...
    const deleteButton = event.target.closest(".delete-button");
    if (deleteButton) {
        const itemId = deleteButton.getAttribute("data-id");
        try {
            await itemsCollection.deleteOne({ _id: new Realm.BSON.ObjectId(itemId) });
            loadGroceryList();
        } catch (err) {
            console.error("Failed to delete item", err);
        }
    }
});

// --- Event Listeners ---
loginForm.addEventListener("submit", handleLogin);
logoutButton.addEventListener("click", handleLogout);

// --- Initial Page Load Check ---
// Check if a user is already logged in from a previous session
if (app.currentUser) {
    user = app.currentUser;
    initializeApp();
}