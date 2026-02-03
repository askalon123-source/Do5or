document.addEventListener("DOMContentLoaded", function () {

    const auth = firebase.auth();
    const db = firebase.database();

    const backBtn = document.getElementById("back_btn");
    const driverBtn = document.getElementById("driver_btn");
    const clientBtn = document.getElementById("client_btn");
    const signUpBtn = document.getElementById("sign_up_btn");
    const progressBar = document.getElementById("progressBar");

    const emailEt = document.getElementById("email_et");
    const passwordEt = document.getElementById("password_et");
    const usernameEt = document.getElementById("username_et");
    const consentCheckbox = document.getElementById("consent_checkbox");

    let userRole = "";

    backBtn.addEventListener("click", () => window.location.href = "login.html");

    driverBtn.addEventListener("click", () => {
        userRole = "driver";
        driverBtn.classList.add("selected");
        clientBtn.classList.remove("selected");
    });

    clientBtn.addEventListener("click", () => {
        userRole = "client";
        clientBtn.classList.add("selected");
        driverBtn.classList.remove("selected");
    });

    signUpBtn.addEventListener("click", registerUser);

    function registerUser() {
        const email = emailEt.value.trim();
        const password = passwordEt.value.trim();
        const username = usernameEt.value.trim();

        if (!email || !password || !username) {
            alert("Заполните все поля!");
            return;
        }

        if (!consentCheckbox.checked) {
            alert("Необходимо принять условия!");
            return;
        }

        if (!userRole) {
            alert("Выберите роль!");
            return;
        }

        progressBar.classList.remove("hidden");
        signUpBtn.disabled = true;

        auth.createUserWithEmailAndPassword(email, password)
            .then(() => saveUserToDatabase(email, username, userRole))
            .catch(error => {
                progressBar.classList.add("hidden");
                signUpBtn.disabled = false;
                alert(error.message || "Ошибка регистрации!");
            });
    }

    function saveUserToDatabase(email, username, role) {
        const userId = auth.currentUser.uid;

        const userInfo = { email, username, role };

        db.ref("Users/" + userId).set(userInfo)
            .then(() => {
                progressBar.classList.add("hidden");
                signUpBtn.disabled = false;

                localStorage.setItem("role", role);
                alert("Регистрация успешна!");
                navigateToRole(role);
            })
            .catch(() => {
                progressBar.classList.add("hidden");
                signUpBtn.disabled = false;
                alert("Ошибка при сохранении данных!");
            });
    }

    function navigateToRole(role) {
        window.location.href = role === "driver" ? "driver.html" : "client.html";
    }

});
