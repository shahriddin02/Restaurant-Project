const CART_API_URL = "https://6a479cc6abfcbaade118bd06.mockapi.io/Cart";

const checkoutSubtotal = document.getElementById("checkout-subtotal");
const checkoutDelivery = document.getElementById("checkout-delivery");
const checkoutTaxes = document.getElementById("checkout-taxes");
const checkoutTotal = document.getElementById("checkout-total");
const placeOrderBtn = document.getElementById("place-order-btn");
const errorMessage = document.getElementById("error-message");
const checkoutGoodsList = document.getElementById("checkout-goods-list"); // контейнер для товаров

// Поля формы
const inputName = document.getElementById("user-name");
const inputPhone = document.getElementById("user-phone");
const inputAddress = document.getElementById("user-address");

let loadedCartItems = [];

function loadCheckoutTotals() {
    fetch(CART_API_URL)
        .then(function(response) {
            return response.json();
        })
        .then(function(cartList) {
            loadedCartItems = cartList;
            checkoutGoodsList.innerHTML = ""; // очищаем перед заполнением
            
            let subtotalPrice = 0;
            let totalItemsCount = 0;

            // Вычисляем суммы и отрисовываем информацию про продукты
            for (let i = 0; i < cartList.length; i++) {
                let item = cartList[i];
                let qty = Number(item.quantity);
                let price = Number(item.priceProduct);
                
                totalItemsCount = totalItemsCount + qty;
                subtotalPrice = subtotalPrice + (price * qty);

                // --- СОЗДАЕМ МИНИ-КАРТОЧКУ С ИНФОРМАЦИЕЙ О ПРОДУКТЕ ---
                let miniCard = document.createElement("div");
                miniCard.className = "checkout-mini-item";

                let img = document.createElement("img");
                img.src = item.logoProduct;
                img.className = "checkout-mini-img";
                miniCard.appendChild(img);

                let infoDiv = document.createElement("div");
                infoDiv.className = "checkout-mini-info";

                let nameP = document.createElement("p");
                nameP.className = "checkout-mini-name";
                nameP.innerHTML = item.nameProduct;
                infoDiv.appendChild(nameP);

                let metaP = document.createElement("p");
                metaP.className = "checkout-mini-meta";
                metaP.innerHTML = "Qty: " + qty;
                infoDiv.appendChild(metaP);

                miniCard.appendChild(infoDiv);

                let priceSpan = document.createElement("span");
                priceSpan.className = "checkout-mini-price";
                priceSpan.innerHTML = "$" + (price * qty).toFixed(2);
                miniCard.appendChild(priceSpan);

                // Добавляем созданный продукт в блок сверху
                checkoutGoodsList.appendChild(miniCard);
            }

            let deliveryFee = 5.99;
            if (totalItemsCount === 0) {
                deliveryFee = 0.00;
            }

            let taxRate = 0.09;
            let taxesPrice = subtotalPrice * taxRate;
            let finalTotalPrice = subtotalPrice + deliveryFee + taxesPrice;

            // Вывод числовых итогов
            checkoutSubtotal.innerHTML = "$" + subtotalPrice.toFixed(2);
            checkoutDelivery.innerHTML = "$" + deliveryFee.toFixed(2);
            checkoutTaxes.innerHTML = "$" + taxesPrice.toFixed(2);
            checkoutTotal.innerHTML = "$" + finalTotalPrice.toFixed(2);
        });
}

// Клик по кнопке оформления заказа
placeOrderBtn.onclick = function() {
    if (inputName.value === "") {
        errorMessage.style.display = "block";
    } else if (inputPhone.value === "") {
        errorMessage.style.display = "block";
    } else if (inputAddress.value === "") {
        errorMessage.style.display = "block";
    } else {
        errorMessage.style.display = "none";
        placeOrderBtn.innerHTML = "Processing...";
        placeOrderBtn.disabled = true;

        clearCartOnServer();
    }
};

// Функция очистки корзины
function clearCartOnServer() {
    if (loadedCartItems.length === 0) {
        window.location.href = "orderSuccess.html";
    } else {
        let itemToDelete = loadedCartItems[0];
        
        fetch(CART_API_URL + "/" + itemToDelete.id, {
            method: "DELETE"
        })
        .then(function(res) {
            if (res.ok === true) {
                let updatedList = [];
                for (let j = 1; j < loadedCartItems.length; j++) {
                    updatedList.push(loadedCartItems[j]);
                }
                loadedCartItems = updatedList;
                
                clearCartOnServer();
            }
        });
    }
}

loadCheckoutTotals();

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