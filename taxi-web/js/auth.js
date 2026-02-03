document.addEventListener("DOMContentLoaded", () => {
    auth.onAuthStateChanged(user => {
        if (user) {
            checkUserRoleOrLoadFromCache(user.uid);
        } else {
            goTo("login");
        }
    });
});

function checkUserRoleOrLoadFromCache(userId) {
    const savedRole = localStorage.getItem("role");

    if (savedRole) {
        navigateToRole(savedRole);
    } else {
        fetchUserRoleFromDatabase(userId);
    }
}

function fetchUserRoleFromDatabase(userId) {
    db.ref("Users/" + userId + "/role").once("value")
        .then(snapshot => {
            if (snapshot.exists()) {
                const role = snapshot.val();
                if (role) {
                    saveUserRoleToCache(role);
                    navigateToRole(role);
                } else {
                    showErrorAndRedirect("Ошибка: роль пользователя не найдена.");
                }
            } else {
                showErrorAndRedirect("Ошибка: роль не найдена. Войдите снова.");
            }
        })
        .catch(() => {
            showErrorAndRedirect("Ошибка загрузки данных. Попробуйте позже.");
        });
}

function saveUserRoleToCache(role) {
    localStorage.setItem("role", role);
}

function navigateToRole(role) {
    if (role === "driver") {
        goTo("driver");
    } else {
        goTo("client");
    }
}

function showErrorAndRedirect(message) {
    alert(message);
    auth.signOut().then(() => goTo("login"));
}
