const PRODUCTS_API_URL = "https://6a45064baab3faec3f694115.mockapi.io/Products";
const CART_API_URL = "https://6a479cc6abfcbaade118bd06.mockapi.io/Cart";

const productContainer = document.getElementById("product-container");

// 1. Извлекаем id продукта из строки браузера (например: product.html?id=3)
let currentUrlParams = new URLSearchParams(window.location.search);
let productId = currentUrlParams.get("id");

// Если id не передан, принудительно откроем первый товар, чтобы страница не была пустой
if (productId === null) {
    productId = "1";
}

// Переменная для хранения текущего выбранного количества еды
let currentQuantity = 1;

function loadProductDetails() {
    // Делаем запрос к конкретному продукту по его id
    fetch(PRODUCTS_API_URL + "/" + productId)
        .then(function(response) {
            return response.json();
        })
        .then(function(productData) {
            // Очищаем загрузочный текст
            productContainer.innerHTML = "";

            // Создаем основную обертку
            let wrapper = document.createElement("div");
            wrapper.className = "product-details-wrapper";

            // --- ЛЕВАЯ КОЛОНКА (КАРТИНКА) ---
            let imageSide = document.createElement("div");
            imageSide.className = "details-image-side";

            let img = document.createElement("img");
            img.src = productData.logoProduct;
            img.className = "big-product-image";
            imageSide.appendChild(img);
            wrapper.appendChild(imageSide);

            // --- ПРАВАЯ КОЛОНКА (ИНФОРМАЦИЯ) ---
            let infoSide = document.createElement("div");
            infoSide.className = "details-info-side";

            // Блок Заголовка и Цены
            let headerBlock = document.createElement("div");
            headerBlock.className = "info-header";

            let title = document.createElement("h1");
            title.className = "details-title";
            title.innerHTML = productData.nameProduct;
            headerBlock.appendChild(title);

            let price = document.createElement("span");
            price.className = "details-price";
            price.innerHTML = "$" + productData.priceProduct;
            headerBlock.appendChild(price);
            infoSide.appendChild(headerBlock);

            // Блок времени приготовления
            let timeBlock = document.createElement("div");
            timeBlock.className = "details-time";
            timeBlock.innerHTML = "⏱ " + productData.cookingTime + " - " + (productData.cookingTime + 5) + " min";
            infoSide.appendChild(timeBlock);

            // Блок описания
            let descriptionBlock = document.createElement("p");
            descriptionBlock.className = "details-description";
            descriptionBlock.innerHTML = productData.descriptionProduct;
            infoContainerText = productData.descriptionProduct;
            
            // Если описание слишком короткое на сервере, добавим стандартный красивый текст, как на макете
            if (productData.descriptionProduct === "descriptionProduct " + productData.id) {
                descriptionBlock.innerHTML = "Premium ingredients slow-cooked to absolute perfection, finished with aged cheese, fresh microgreens, and a touch of organic truffle oil. A luxurious, earthy classic perfect for an indulgent culinary evening.";
            }
            infoSide.appendChild(descriptionBlock);

            // --- БЛОК ДЕЙСТВИЙ (СЧЕТЧИК И КНОПКА) ---
            let actionsRow = document.createElement("div");
            actionsRow.className = "actions-row";

            // Контейнер счетчика количества
            let quantitySelector = document.createElement("div");
            quantitySelector.className = "quantity-selector";

            let minusBtn = document.createElement("button");
            minusBtn.className = "qty-btn";
            minusBtn.innerHTML = "−";
            
            let qtyNumber = document.createElement("span");
            qtyNumber.className = "qty-number";
            qtyNumber.innerHTML = currentQuantity;

            let plusBtn = document.createElement("button");
            plusBtn.className = "qty-btn";
            plusBtn.innerHTML = "+";

            // Логика кнопок плюс/минус с развернутыми проверками
            minusBtn.onclick = function() {
                if (currentQuantity > 1) {
                    currentQuantity = currentQuantity - 1;
                    qtyNumber.innerHTML = currentQuantity;
                }
            };

            plusBtn.onclick = function() {
                currentQuantity = currentQuantity + 1;
                qtyNumber.innerHTML = currentQuantity;
            };

            quantitySelector.appendChild(minusBtn);
            quantitySelector.appendChild(qtyNumber);
            quantitySelector.appendChild(plusBtn);
            actionsRow.appendChild(quantitySelector);

            // Кнопка добавления в заказ
            let orderBtn = document.createElement("button");
            orderBtn.className = "order-btn";
            orderBtn.innerHTML = "Add to Order • $" + productData.priceProduct;

            // Динамическое обновление цены на кнопке при изменении количества
            minusBtn.addEventListener("click", function() {
                let totalCost = (Number(productData.priceProduct) * currentQuantity);
                orderBtn.innerHTML = "Add to Order • $" + totalCost.toFixed(2);
            });
            plusBtn.addEventListener("click", function() {
                let totalCost = (Number(productData.priceProduct) * currentQuantity);
                orderBtn.innerHTML = "Add to Order • $" + totalCost.toFixed(2);
            });

            // Отправка товара в корзину при клике
            orderBtn.onclick = function() {
                orderBtn.innerHTML = "Sending...";
                orderBtn.disabled = true;

                let cartItem = {
                    productId: productData.id,
                    nameProduct: productData.nameProduct,
                    priceProduct: productData.priceProduct,
                    logoProduct: productData.logoProduct,
                    quantity: currentQuantity
                };

                fetch(CART_API_URL, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(cartItem)
                })
                .then(function(res) {
                    if (res.ok === true) {
                        orderBtn.innerHTML = "Added Successfully!";
                    } else {
                        orderBtn.innerHTML = "Server Error";
                    }

                    setTimeout(function() {
                        let totalCost = (Number(productData.priceProduct) * currentQuantity);
                        orderBtn.innerHTML = "Add to Order • $" + totalCost.toFixed(2);
                        orderBtn.disabled = false;
                    }, 2000);
                });
            };

            actionsRow.appendChild(orderBtn);
            infoSide.appendChild(actionsRow);

            wrapper.appendChild(infoSide);
            productContainer.appendChild(wrapper);
        })
        .catch(function() {
            productContainer.innerHTML = "<p class='loading-text' style='color: red;'>Не удалось загрузить данные блюда.</p>";
        });
}

// Запускаем загрузку
loadProductDetails();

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