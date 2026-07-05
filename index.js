const PRODUCTS_API_URL = "https://6a45064baab3faec3f694115.mockapi.io/Products";
const CART_API_URL = "https://6a479cc6abfcbaade118bd06.mockapi.io/Cart";

const productsGrid = document.getElementById("products-grid");

// 1. ФУНКЦИЯ ДЛЯ ОБНОВЛЕНИЯ КРУЖКА КОРЗИНЫ
function updateCartBadge() {
    let badge = document.getElementById("cart-badge-count");
    if (badge === null) { return; }

    fetch(CART_API_URL)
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

// 2. ФУНКЦИЯ ДЛЯ ОБНОВЛЕНИЯ КРУЖКА ИЗБРАННОГО
function updateFavoritesBadge() {
    let favBadge = document.getElementById("favorites-badge-count");
    if (favBadge === null) { return; }

    fetch(PRODUCTS_API_URL)
        .then(function(res) { return res.json(); })
        .then(function(productsList) {
            let likedCount = 0;

            // Цикл for ищет только те продукты, у которых isLiked равен true
            for (let i = 0; i < productsList.length; i++) {
                if (productsList[i].isLiked === true) {
                    likedCount = likedCount + 1;
                }
            }

            // Показываем кружок, если есть лайки
            if (likedCount > 0) {
                favBadge.innerHTML = likedCount;
                favBadge.style.display = "flex";
            } else {
                favBadge.style.display = "none";
            }
        });
}

function loadProducts() {
    fetch(PRODUCTS_API_URL)
        .then(function(response) { return response.json(); })
        .then(function(productsList) {
            productsGrid.innerHTML = "";

            for (let i = 0; i < productsList.length; i++) {
                let currentProduct = productsList[i];
                
                let card = document.createElement("div");
                card.className = "product-card";

                let imageContainer = document.createElement("div");
                imageContainer.className = "image-container";
                
                imageContainer.style.cursor = "pointer";
                imageContainer.onclick = function(event) {
                    if (event.target.className !== "like-btn") {
                        window.location.href = "product.html?id=" + currentProduct.id;
                    }
                };

                let img = document.createElement("img");
                img.src = currentProduct.logoProduct;
                img.className = "product-image";
                imageContainer.appendChild(img);

                let likeBtn = document.createElement("button");
                likeBtn.className = "like-btn";
                if (currentProduct.isLiked === true) {
                    likeBtn.innerHTML = "❤️";
                } else {
                    likeBtn.innerHTML = "🤍";
                }
                
                likeBtn.onclick = function() {
                    let nextState;
                    if (currentProduct.isLiked === true) {
                        nextState = false;
                    } else {
                        nextState = true;
                    }

                    fetch(PRODUCTS_API_URL + "/" + currentProduct.id, {
                        method: "PUT",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ isLiked: nextState })
                    })
                    .then(function(res) {
                        if (res.ok === true) {
                            currentProduct.isLiked = nextState;
                            if (currentProduct.isLiked === true) {
                                likeBtn.innerHTML = "❤️";
                            } else {
                                likeBtn.innerHTML = "🤍";
                            }
                            // МГНОВЕННО ОБНОВЛЯЕМ ЦИФРУ ЛАЙКОВ ПОСЛЕ НАЖАТИЯ СЕРДЕЧКА
                            updateFavoritesBadge();
                        }
                    });
                };
                imageContainer.appendChild(likeBtn);

                let timeBadge = document.createElement("span");
                timeBadge.className = "time-badge";
                timeBadge.innerHTML = currentProduct.cookingTime + " min";
                imageContainer.appendChild(timeBadge);
                card.appendChild(imageContainer);

                let infoContainer = document.createElement("div");
                infoContainer.className = "product-info";

                let title = document.createElement("h3");
                title.className = "product-name";
                title.innerHTML = currentProduct.nameProduct;
                title.style.cursor = "pointer";
                title.onclick = function() {
                    window.location.href = "product.html?id=" + currentProduct.id;
                };
                infoContainer.appendChild(title);

                let description = document.createElement("p");
                description.className = "product-description";
                description.innerHTML = currentProduct.descriptionProduct;
                infoContainer.appendChild(description);

                let footerContainer = document.createElement("div");
                footerContainer.className = "product-footer";

                let price = document.createElement("span");
                price.className = "product-price";
                price.innerHTML = "$" + currentProduct.priceProduct;
                footerContainer.appendChild(price);

                let addBtn = document.createElement("button");
                addBtn.className = "add-btn";
                addBtn.innerHTML = "Add";
                
                addBtn.onclick = function() {
                    addBtn.innerHTML = "Adding...";
                    let cartItem = {
                        productId: currentProduct.id,
                        nameProduct: currentProduct.nameProduct,
                        priceProduct: currentProduct.priceProduct,
                        logoProduct: currentProduct.logoProduct,
                        quantity: 1
                    };

                    fetch(CART_API_URL, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify(cartItem)
                    })
                    .then(function() {
                        addBtn.innerHTML = "Added!";
                        updateCartBadge();
                        setTimeout(function() { addBtn.innerHTML = "Add"; }, 1500);
                    });
                };
                
                footerContainer.appendChild(addBtn);
                infoContainer.appendChild(footerContainer);
                card.appendChild(infoContainer);
                productsGrid.appendChild(card);
            }
        });
}

// Запуск при открытии страницы
loadProducts();
updateCartBadge();
updateFavoritesBadge();