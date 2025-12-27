const APP_PREFIX = 'shopeasy_';

const DB = {
    USERS: `${APP_PREFIX}users`,
    SESSION: `${APP_PREFIX}currentUser`,
    CART: `${APP_PREFIX}cart_`
};

function getAllUsers() {
    const rawData = localStorage.getItem(DB.USERS);
    return rawData ? JSON.parse(rawData) : [];
}

function registerNewUser(fullName, email, password) {
    const users = getAllUsers();
    const exists = users.some(user => user.email === email);

    if (exists) {
        return { ok: false, message: "This email is already registered." };
    }

    users.push({
        name: fullName,
        email: email,
        pass: password
    });

    localStorage.setItem(DB.USERS, JSON.stringify(users));
    return { ok: true };
}

function authenticateUser(email, password) {
    const users = getAllUsers();
    const validUser = users.find(u => u.email === email && u.pass === password);

    if (validUser) {
        localStorage.setItem(DB.SESSION, JSON.stringify(validUser));
        return { ok: true, user: validUser };
    }

    return { ok: false, message: "Wrong email or password." };
}

function getSessionUser() {
    return JSON.parse(localStorage.getItem(DB.SESSION));
}

function logoutUser() {
    localStorage.removeItem(DB.SESSION);
}

function getUserCart(email) {
    if (!email) return [];
    const key = DB.CART + email;
    return JSON.parse(localStorage.getItem(key)) || [];
}

function saveToCart(item, email) {
    let currentCart = getUserCart(email);
    const existingIndex = currentCart.findIndex(p => p.id === item.id);

    if (existingIndex > -1) {
        currentCart[existingIndex].quantity += 1;
    } else {
        currentCart.push({ ...item, quantity: 1 });
    }

    localStorage.setItem(DB.CART + email, JSON.stringify(currentCart));
    return currentCart;
}

function removeItemFromCart(itemId, email) {
    let cart = getUserCart(email);
    const updatedCart = cart.filter(item => item.id !== itemId);
    localStorage.setItem(DB.CART + email, JSON.stringify(updatedCart));
    return updatedCart;
}
