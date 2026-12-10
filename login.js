const formLogin = document.getElementById("form-login");
const pesanLogin = document.getElementById("pesan-login");

formLogin.addEventListener("submit", async function(event) {
    event.preventDefault();

    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    pesanLogin.innerText = "Sedang memproses...";

    const { data, error } = await supabaseClient.auth.signInWithPassword({
        email: email,
        password: password
    });

    if (error) {
        pesanLogin.innerText = "Login gagal: " + error.message;
        return;
    }

    if (data.user.id !== "7cb337cf-e7bf-4206-936b-a50648010b26") {
        await supabaseClient.auth.signOut();
        pesanLogin.innerText = "Akun ini bukan Admin.";
        return;
    }

    window.location.href = "admin.html";
});