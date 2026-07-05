const PRODUCTS_API_URL = "https://6a45064baab3faec3f694115.mockapi.io/Products";
const CART_API_URL = "https://6a479cc6abfcbaade118bd06.mockapi.io/Cart";

const favoritesGrid = document.getElementById("favorites-grid");
const favoritesCountText = document.getElementById("favorites-count");

function loadFavorites() {
    fetch(PRODUCTS_API_URL)
        .then(function(response) {
            return response.json();
        })
        .then(function(productsList) {
            favoritesGrid.innerHTML = "";
            let favoritesCounter = 0;

            for (let i = 0; i < productsList.length; i++) {
                let currentProduct = productsList[i];

                if (currentProduct.isLiked === true) {
                    favoritesCounter = favoritesCounter + 1;

                    let card = document.createElement("div");
                    card.className = "product-card";

                    let imageContainer = document.createElement("div");
                    imageContainer.className = "image-container";

                    let img = document.createElement("img");
                    img.src = currentProduct.logoProduct;
                    img.className = "product-image";
                    imageContainer.appendChild(img);

                    let likeBtn = document.createElement("button");
                    likeBtn.className = "like-btn";
                    likeBtn.innerHTML = "❤️";
                    
                    likeBtn.onclick = function() {
                        // При удалении шлем PUT на сервер с false
                        fetch(PRODUCTS_API_URL + "/" + currentProduct.id, {
                            method: "PUT",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ isLiked: false })
                        })
                        .then(function(res) {
                            if (res.ok === true) {
                                loadFavorites(); // Перерисовываем экран
                            }
                        });
                    };
                    imageContainer.appendChild(likeBtn);
                    card.appendChild(imageContainer);

                    let infoContainer = document.createElement("div");
                    infoContainer.className = "product-info";

                    let title = document.createElement("h3");
                    title.className = "product-name";
                    title.innerHTML = currentProduct.nameProduct;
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
                            setTimeout(function() { addBtn.innerHTML = "Add"; }, 1500);
                        });
                    };

                    footerContainer.appendChild(addBtn);
                    infoContainer.appendChild(footerContainer);
                    card.appendChild(infoContainer);
                    favoritesGrid.appendChild(card);
                }
            }

            favoritesCountText.innerHTML = favoritesCounter + " items saved to Favorites";

            if (favoritesCounter === 0) {
                favoritesGrid.innerHTML = "<p class='loading-text'>У вас пока нет избранных блюд. Зайдите на главную и нажмите ❤️ на блюде!</p>";
            }
        });
}

loadFavorites();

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