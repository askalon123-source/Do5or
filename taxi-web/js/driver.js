document.addEventListener("DOMContentLoaded", () => {

    const auth = firebase.auth();
    const db = firebase.database();
    const ordersLayout = document.getElementById("ordersLayout");

    let driverId = null;
    let currentCity = null;
    let knownOrders = new Set();
    let firstLoad = true;

    auth.onAuthStateChanged(user => {
        if (!user) {
            window.location.href = "login.html";
            return;
        }
        driverId = user.uid;
        fetchDriverCity();
        listenToAllOrders();
    });

    function fetchDriverCity() {
        db.ref("Drivers/" + driverId + "/city").once("value")
            .then(snapshot => {
                currentCity = snapshot.val();
                if (!currentCity) {
                    ordersLayout.innerHTML = "<p>Город не настроен</p>";
                    return;
                }
                loadOrdersForCity();
                checkActiveOrder();
                listenForOrderConfirmation();
            });
    }

    function loadOrdersForCity() {
        db.ref("Orders/" + currentCity)
            .orderByChild("status")
            .equalTo("pending")
            .on("value", snapshot => {
                ordersLayout.innerHTML = "";
                snapshot.forEach(orderSnap => {
                    const order = orderSnap.val();
                    const orderId = orderSnap.key;
                    renderOrder(orderId, order);
                });
            });
    }

    function renderOrder(orderId, order) {
        const div = document.createElement("div");
        div.className = "order-card";
        div.innerHTML = `
            <div><b>Откуда:</b> ${order.from || "—"}</div>
            <div><b>Куда:</b> ${order.to || "—"}</div>
            <div><b>Цена:</b> ${order.price || "—"} ₽</div>
            <button class="accept-btn">Предложить цену</button>
        `;

        div.querySelector("button").onclick = () => openOfferDialog(orderId, order.price);
        ordersLayout.appendChild(div);
    }

    // 🔔 Слушатель всех заказов (уведомления)
    function listenToAllOrders() {
        db.ref("Orders").on("value", snapshot => {
            const currentOrders = new Set();

            snapshot.forEach(citySnap => {
                const city = citySnap.key;
                citySnap.forEach(orderSnap => {
                    const status = orderSnap.child("status").val();
                    if (status === "pending") {
                        const uniqueId = city + "_" + orderSnap.key;
                        currentOrders.add(uniqueId);

                        if (!firstLoad && !knownOrders.has(uniqueId) && city === currentCity) {
                            showBrowserNotification("Новый заказ в вашем городе!");
                        }
                    }
                });
            });

            knownOrders = currentOrders;
            firstLoad = false;
        });
    }

    function showBrowserNotification(text) {
        if (Notification.permission === "granted") {
            new Notification("Такси", { body: text });
        } else if (Notification.permission !== "denied") {
            Notification.requestPermission();
        }
    }

    function openOfferDialog(orderId, basePrice) {
        const price = prompt("Ваша цена:", basePrice || 100);
        const time = prompt("Через сколько минут приедете?", "5");

        if (!price || !time) return;

        db.ref(`Orders/${currentCity}/${orderId}/offers/${driverId}`).set({
            driverId,
            time,
            price: parseInt(price)
        });

        alert("Предложение отправлено");
    }

    function listenForOrderConfirmation() {
        db.ref("Orders/" + currentCity).on("value", snapshot => {
            snapshot.forEach(orderSnap => {
                const order = orderSnap.val();
                if (order.confirmedDriver === driverId && order.status === "confirmed") {
                    window.location.href = `driver-order-status.html?orderId=${orderSnap.key}&city=${currentCity}`;
                }
            });
        });
    }

    function checkActiveOrder() {
        db.ref("Orders/" + currentCity)
            .orderByChild("confirmedDriver")
            .equalTo(driverId)
            .once("value", snapshot => {
                snapshot.forEach(orderSnap => {
                    const status = orderSnap.child("status").val();
                    if (!["completed", "cancelled"].includes(status)) {
                        window.location.href = `driver-order-status.html?orderId=${orderSnap.key}&city=${currentCity}`;
                    }
                });
            });
    }

});

function goHistory(){ window.location.href = "driver-history.html"; }
function goProfile(){ window.location.href = "profile.html"; }
function goSettings(){ window.location.href = "settings.html"; }
