document.addEventListener("DOMContentLoaded", function () {

    const auth = firebase.auth();
    const db = firebase.database();

    const emailEt = document.getElementById("email_et");
    const passwordEt = document.getElementById("password_et");
    const loginBtn = document.getElementById("login_btn");
    const progressBar = document.getElementById("progressBar");
    const goToRegister = document.getElementById("go_to_register_activity_tv");

    // ПЕРЕХОД НА РЕГИСТРАЦИЮ (фикс)
    goToRegister.addEventListener("click", function () {
        window.location.href = "register.html";
    });

    loginBtn.addEventListener("click", loginUser);

    // Если уже залогинен и роль есть
    auth.onAuthStateChanged(function (user) {
        const savedRole = localStorage.getItem("role");
        if (user && savedRole) {
            navigateToRole(savedRole);
        }
    });

    function loginUser() {
        const email = emailEt.value.trim();
        const password = passwordEt.value.trim();

        if (!email || !password) {
            alert("Заполните все поля!");
            return;
        }

        progressBar.classList.remove("hidden");

        auth.signInWithEmailAndPassword(email, password)
            .then(() => checkUserRole())
            .catch(error => {
                progressBar.classList.add("hidden");
                alert(error.message || "Ошибка входа!");
            });
    }

    function checkUserRole() {
        const userId = auth.currentUser.uid;

        db.ref("Users/" + userId + "/role").once("value")
            .then(snapshot => {
                progressBar.classList.add("hidden");

                if (snapshot.exists()) {
                    const role = snapshot.val();
                    localStorage.setItem("role", role);
                    navigateToRole(role);
                } else {
                    alert("Ошибка: роль не найдена!");
                }
            })
            .catch(() => {
                progressBar.classList.add("hidden");
                alert("Ошибка загрузки данных!");
            });
    }

    function navigateToRole(role) {
        if (role === "driver") {
            window.location.href = "driver.html";
        } else {
            window.location.href = "client.html";
        }
    }

});
