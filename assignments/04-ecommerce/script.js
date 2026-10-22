
const products = [
    {category: "Phoenix Feather", name: "Holly Wand", price: 7, description: "11 inches, holly with a phoenix feather core. Loyal and unwavering, but picky about its owner.", img: "../../images/assignment4/hollyWood.jpg", selected: false},
    {category: "Dragon Heartstring", name: "Elder Wand", price: 30, description: "14 inches, elder with a dragon heartstring core. Immense power, but very hard to control.", img: "../../images/assignment4/elderWood.jpg", selected: false},
    {category: "Unicorn Tail Hair", name: "Yew Wand", price: 22, description: "13 inches, yew with a unicorn hair core. Steady and dependable, with a quiet strength.", img: "../../images/assignment4/yewWood.jpg", selected: false},
    {category: "Dragon Heartstring", name: "Vine Wand", price: 16, description: "10 inches, vine with a dragon heartstring core. Fast and powerful, and it needs a firm hand.", img: "../../images/assignment4/vineWood.jpg", selected: false},
    {category: "Phoenix Feather", name: "Hawthorn Wand", price: 12, description: "12 inches, hawthorn with a phoenix feather core. Fiercely loyal, with a stubborn streak.", img: "../../images/assignment4/hawthornWood.png", selected: false},
    {category: "Unicorn Tail Hair", name: "Willow Wand", price: 9, description: "9 inches, willow with a unicorn hair core. Gentle and faithful, a good first wand.", img: "../../images/assignment4/willowWood.png", selected: false}
];

const catalogElement = document.getElementById("catalog");
const categoryFilters = document.getElementById("category-buttons");
const cartItemsElement = document.getElementById("cart-items");
const cartTotalElement = document.getElementById("cart-total");
const addSelected = document.getElementById("add-selected");
const sortSelected = document.getElementById("sort-select");

let cart = [];
let currentCategory = "All";
let currentSort = "featured";

function formatPrice(amount) {
    return amount + " Galleons";
}

function addToCart(product) {
    cart.push(product);
    renderCart();
}

function renderCart() {
    cartItemsElement.innerHTML = "";

    cart.forEach(item => {
        const row = document.createElement("li");
        row.textContent = item.name + " - " + formatPrice(item.price);
        cartItemsElement.append(row);
    });

    const prices = cart.map(item => item.price);
    const total = prices.reduce((sum, price) => sum + price, 0);

    const itemWord = cart.length === 1 ? "item" : "items";

    cartTotalElement.textContent =
        "Total: " + formatPrice(total) +
        " (" + cart.length + " " + itemWord + ")";
}

function updateSelectedButton() {
    const selectedProducts = products.filter(product => product.selected);
    const count = selectedProducts.length;

    addSelected.disabled = count === 0;

    if (count === 0) {
        addSelected.textContent = "Select Items First";
    } else {
        addSelected.textContent = "Add " + count + " Items to Cart";
    }
}

function renderProduct(product) {
    const card = document.createElement("article");
    card.classList.add("productCard");

    if (product.selected) {
        card.classList.add("selected");
    }

    const img = document.createElement("img");
    img.src = product.img;
    img.alt = product.name;

    const wandName = document.createElement("h3");
    wandName.textContent = product.name;

    const price = document.createElement("p");
    price.textContent = formatPrice(product.price);

    const description = document.createElement("p");
    description.textContent = product.description;

    const addButton = document.createElement("button");
    addButton.type = "button";
    addButton.textContent = "Add to Cart";

    addButton.addEventListener("click", () => {
        addToCart(product);
    });

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = product.selected;

    checkbox.addEventListener("change", () => {
        product.selected = checkbox.checked;
        card.classList.toggle("selected", product.selected);
        updateSelectedButton();
    });

    card.append(wandName, img, price, description, checkbox, addButton);
    catalogElement.append(card);
}

function renderCatalog() {
    catalogElement.innerHTML = "";

    const visibleProducts = products.filter(product => {
        return currentCategory === "All" ||
            product.category === currentCategory;
    });

    if (currentSort === "price-low") {
        visibleProducts.sort((a, b) => a.price - b.price);
    } else if (currentSort === "price-high") {
        visibleProducts.sort((a, b) => b.price - a.price);
    } else if (currentSort === "name") {
        visibleProducts.sort((a, b) => a.name.localeCompare(b.name));
    }

    visibleProducts.forEach(renderProduct);
    updateSelectedButton();
}

function renderCategoryButtons() {
    const categories = [
        "All",
        ...new Set(products.map(product => product.category))
    ];

    categories.forEach(category => {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = category;

        button.addEventListener("click", () => {
            currentCategory = category;
            renderCatalog();
        });

        categoryFilters.append(button);
    });
}

addSelected.addEventListener("click", () => {
    const selectedProducts = products.filter(product => product.selected);

    selectedProducts.forEach(product => {
        addToCart(product);
        product.selected = false;
    });

    renderCatalog();
});

sortSelected.addEventListener("change", () => {
    currentSort = sortSelected.value;
    renderCatalog();
});

renderCategoryButtons();
renderCatalog();
renderCart();



