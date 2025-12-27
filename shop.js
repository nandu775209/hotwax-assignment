const STORE_API = 'https://fakestoreapi.com/products';
let productsData = [];

document.addEventListener('DOMContentLoaded', () => {
    protectRoute();
    loadProducts();

    document
        .getElementById('searchInput')
        .addEventListener('input', debounce(handleSearch, 300));

    document
        .getElementById('categoryFilter')
        .addEventListener('change', handleFilter);
});

async function loadProducts() {
    const grid = document.getElementById('productsGrid');
    const spinner = document.getElementById('loader');

    try {
        spinner.classList.remove('hidden');
        const response = await fetch(STORE_API);
        productsData = await response.json();
        renderProductGrid(productsData);
        setupCategoryDropdown();
    } catch (error) {
        grid.innerHTML =
            '<div class="error-msg" style="display:block;text-align:center">Failed to load products</div>';
        showToast('Error fetching data', 'error');
    } finally {
        spinner.classList.add('hidden');
    }
}

function renderProductGrid(items) {
    const grid = document.getElementById('productsGrid');
    const user = getSessionUser();
    const userCart = getUserCart(user.email);
    const cartIds = userCart.map(item => item.id);

    const cardsHtml = items.map(product => {
        const isAdded = cartIds.includes(product.id);

        return `
            <div class="product-card">
                <div class="product-image-container">
                    <img src="${product.image}" alt="${product.title}" loading="lazy">
                </div>

                <div class="product-details">
                    <h3 class="product-title">${product.title}</h3>

                    <div class="product-bottom">
                        <span class="price">₹${product.price}</span>
                        <button 
                            class="add-btn ${isAdded ? 'added' : ''}"
                            onclick="triggerAddToCart(${product.id}, this)">
                            ${isAdded ? 'In Cart' : 'Add'}
                        </button>
                    </div>
                </div>
            </div>
        `;
    }).join('');

    grid.innerHTML = cardsHtml;
}

function triggerAddToCart(id, btnElement) {
    const product = productsData.find(p => p.id === id);
    const user = getSessionUser();

    if (!product) return;

    saveToCart(product, user.email);
    updateNavbar();

    btnElement.innerText = 'In Cart';
    btnElement.classList.add('added');

    showToast('Added to cart', 'success');
}

function setupCategoryDropdown() {
    const select = document.getElementById('categoryFilter');
    const categories = [...new Set(productsData.map(p => p.category))];

    categories.forEach(cat => {
        const option = document.createElement('option');
        option.value = cat;
        option.textContent = cat.charAt(0).toUpperCase() + cat.slice(1);
        select.appendChild(option);
    });
}

function handleSearch() {
    filterData();
}

function handleFilter() {
    filterData();
}

function filterData() {
    const query = document.getElementById('searchInput').value.toLowerCase();
    const category = document.getElementById('categoryFilter').value;

    const filtered = productsData.filter(item => {
        const matchesSearch = item.title.toLowerCase().includes(query);
        const matchesCategory =
            category === 'all' || item.category === category;
        return matchesSearch && matchesCategory;
    });

    renderProductGrid(filtered);
}

function debounce(func, delay) {
    let timer;
    return function (...args) {
        clearTimeout(timer);
        timer = setTimeout(() => func.apply(this, args), delay);
    };
}
