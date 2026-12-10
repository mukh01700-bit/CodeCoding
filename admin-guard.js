const ADMIN_UID = "7cb337cf-e7bf-4206-936b-a50648010b26";

async function periksaAdmin() {
    const { data, error } = await supabaseClient.auth.getUser();

    if (error || !data.user || data.user.id !== ADMIN_UID) {
        window.location.replace("login.html");
        return;
    }

    console.log("Admin berhasil diverifikasi.");
}

async function logoutAdmin() {
    const { error } = await supabaseClient.auth.signOut();

    if (error) {
        alert("Gagal logout: " + error.message);
        return;
    }

    window.location.replace("login.html");
}

periksaAdmin();