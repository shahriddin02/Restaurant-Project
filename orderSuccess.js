const backToHomeBtn = document.getElementById("back-to-home-btn");
const dynamicOrderId = document.getElementById("dynamic-order-id");

function generateOrderNumber() {
    // Генерируем случайное число от 1000 до 9999 математическим путем
    let randomNumber = Math.floor(Math.random() * 9000) + 1000;
    
    // Вставляем сгенерированный номер заказа в HTML элемент
    dynamicOrderId.innerHTML = "#" + randomNumber;
}

// При нажатии на кнопку возврата перенаправляем на главную страницу каталога
backToHomeBtn.onclick = function() {
    window.location.href = "index.html";
};

// Запускаем генерацию номера при открытии страницы
generateOrderNumber();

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