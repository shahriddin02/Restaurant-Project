const CART_API_URL = "https://6a479cc6abfcbaade118bd06.mockapi.io/Cart";

const cartItemsList = document.getElementById("cart-items-list");
const itemsCountLabel = document.getElementById("items-count-label");
const summarySubtotal = document.getElementById("summary-subtotal");
const summaryDelivery = document.getElementById("summary-delivery");
const summaryTaxes = document.getElementById("summary-taxes");
const summaryTotal = document.getElementById("summary-total");
const checkoutBtn = document.getElementById("checkout-btn");

// Функция пересчета всей математики корзины
function calculateOrderPrices(cartList) {
    let totalItemsQuantity = 0;
    let subtotalPrice = 0;

    // Считаем суммы простым циклом
    for (let i = 0; i < cartList.length; i++) {
        let item = cartList[i];
        let qty = Number(item.quantity);
        let price = Number(item.priceProduct);

        totalItemsQuantity = totalItemsQuantity + qty;
        subtotalPrice = subtotalPrice + (price * qty);
    }

    // Если корзина пустая, доставка равна 0, иначе $5.99
    let deliveryFee = 5.99;
    if (totalItemsQuantity === 0) {
        deliveryFee = 0.00;
    }

    // Считаем налог вручную (9% от промежуточного итога)
    let taxRate = 0.09;
    let taxesPrice = subtotalPrice * taxRate;

    // Итоговая сумма
    let finalTotalPrice = subtotalPrice + deliveryFee + taxesPrice;

    // Выводим результаты на экран с округлением до двух знаков
    itemsCountLabel.innerHTML = totalItemsQuantity;
    summarySubtotal.innerHTML = "$" + subtotalPrice.toFixed(2);
    summaryDelivery.innerHTML = "$" + deliveryFee.toFixed(2);
    summaryTaxes.innerHTML = "$" + taxesPrice.toFixed(2);
    summaryTotal.innerHTML = "$" + finalTotalPrice.toFixed(2);
}

// Функция загрузки данных корзины с сервера
function loadCartItems() {
    fetch(CART_API_URL)
        .then(function(response) {
            return response.json();
        })
        .then(function(cartList) {
            cartItemsList.innerHTML = "";

            // Если на сервере пусто
            if (cartList.length === 0) {
                cartItemsList.innerHTML = "<p class='loading-text'>Ваша корзина пуста.</p>";
                calculateOrderPrices([]);
                return;
            }

            // Рендерим элементы через цикл
            for (let i = 0; i < cartList.length; i++) {
                let currentItem = cartList[i];

                let itemCard = document.createElement("div");
                itemCard.className = "cart-item";

                // Левая часть карточки
                let leftSide = document.createElement("div");
                leftSide.className = "cart-item-left";

                let img = document.createElement("img");
                img.src = currentItem.logoProduct;
                img.className = "cart-item-image";
                leftSide.appendChild(img);

                let details = document.createElement("div");
                details.className = "cart-item-details";

                let name = document.createElement("h3");
                name.className = "cart-item-name";
                name.innerHTML = currentItem.nameProduct;
                details.appendChild(name);

                let desc = document.createElement("p");
                desc.className = "cart-item-desc";
                desc.innerHTML = "Delicious choice perfectly prepared for you.";
                details.appendChild(desc);

                leftSide.appendChild(details);
                itemCard.appendChild(leftSide);

                // Правая часть карточки
                let rightSide = document.createElement("div");
                rightSide.className = "cart-item-right";

                // Кнопка удаления (крестик)
                let removeBtn = document.createElement("button");
                removeBtn.className = "remove-item-btn";
                removeBtn.innerHTML = "✕";
                removeBtn.onclick = function() {
                    fetch(CART_API_URL + "/" + currentItem.id, {
                        method: "DELETE"
                    })
                    .then(function(res) {
                        if (res.ok === true) {
                            loadCartItems(); // Перезагружаем список
                        }
                    });
                };
                rightSide.appendChild(removeBtn);

                // Блок управления количеством
                let qtyControl = document.createElement("div");
                qtyControl.className = "quantity-control";

                let minusBtn = document.createElement("button");
                minusBtn.className = "qty-btn";
                minusBtn.innerHTML = "−";
                minusBtn.onclick = function() {
                    let currentQty = Number(currentItem.quantity);
                    if (currentQty > 1) {
                        let newQty = currentQty - 1;
                        updateItemQuantity(currentItem.id, newQty);
                    }
                };

                let qtyVal = document.createElement("span");
                qtyVal.className = "qty-val";
                qtyVal.innerHTML = currentItem.quantity;

                let plusBtn = document.createElement("button");
                plusBtn.className = "qty-btn";
                plusBtn.innerHTML = "+";
                plusBtn.onclick = function() {
                    let currentQty = Number(currentItem.quantity);
                    let newQty = currentQty + 1;
                    updateItemQuantity(currentItem.id, newQty);
                };

                qtyControl.appendChild(minusBtn);
                qtyControl.appendChild(qtyVal);
                qtyControl.appendChild(plusBtn);
                rightSide.appendChild(qtyControl);

                // Суммарная цена за эту позицию
                let priceLabel = document.createElement("span");
                priceLabel.className = "cart-item-price";
                let totalItemCost = Number(currentItem.priceProduct) * Number(currentItem.quantity);
                priceLabel.innerHTML = "$" + totalItemCost.toFixed(2);
                rightSide.appendChild(priceLabel);

                itemCard.appendChild(rightSide);
                cartItemsList.appendChild(itemCard);
            }

            // Вызываем расчет цен для всей корзины
            calculateOrderPrices(cartList);
        });
}

// Функция обновления количества на сервере
function updateItemQuantity(itemId, newQty) {
    fetch(CART_API_URL + "/" + itemId, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            quantity: newQty
        })
    })
    .then(function(res) {
        if (res.ok === true) {
            loadCartItems();
        }
    });
}

// Логика перехода к оформлению заказа (5 страница)
checkoutBtn.onclick = function() {
    window.location.href = "checkout.html";
};

// Запуск загрузки
loadCartItems();

// Код для обновления счетчиков (вставить в конец cart.js, favorites.js, checkout.js и т.д.)
function updateCartBadge() {
    let badge = document.getElementById("cart-badge-count");
    if (badge === null) {
        return;
    }
    fetch("https://6a479cc6abfcbaade118bd06.mockapi.io/Cart")
        .then(function(res) { return res.json(); })
        .then(function(cartItems) {
            let totalCount = 0;
            for (let i = 0; i < cartItems.length; i++) {
                totalCount = totalCount + Number(cartItems[i].quantity);
            }
            if (totalCount > 0) {
                badge.innerHTML = totalCount;
                badge.style.display = "flex";
            } else {
                badge.style.display = "none";
            }
        });
}

function updateFavoritesBadge() {
    let favBadge = document.getElementById("favorites-badge-count");
    if (favBadge === null) {
        return;
    }
    fetch("https://6a45064baab3faec3f694115.mockapi.io/Products")
        .then(function(res) { return res.json(); })
        .then(function(productsList) {
            let likedCount = 0;
            for (let i = 0; i < productsList.length; i++) {
                if (productsList[i].isLiked === true) {
                    likedCount = likedCount + 1;
                }
            }
            if (likedCount > 0) {
                favBadge.innerHTML = likedCount;
                favBadge.style.display = "flex";
            } else {
                favBadge.style.display = "none";
            }
        });
}

// ОБЯЗАТЕЛЬНО ВЫЗЫВАЕМ ИХ ТУТ ЖЕ, ЧТОБЫ ОНИ СРАБОТАЛИ ПРИ ЗАГРУЗКЕ СТРАНИЦЫ
updateCartBadge();
updateFavoritesBadge();