const API = "http://localhost:5000";

function saveToken(token) {
    localStorage.setItem("token", token);
}

function getToken() {
    return localStorage.getItem("token");
}

function logout() {
    localStorage.removeItem("token");
    window.location = "login.html";
}

async function register() {
    const name = document.getElementById("name").value;
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    await fetch(API + "/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password })
    });

    alert("Registered successfully");
    window.location = "login.html";
}

async function login() {
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    const res = await fetch(API + "/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
    });

    const data = await res.json();
    saveToken(data.token);
    window.location = "dashboard.html";
}

function goEnhance() { window.location = "enhance.html"; }
function goHistory() { window.location = "history.html"; }
function goAdmin() { window.location = "admin.html"; }
function goDashboard() { window.location = "dashboard.html"; }

async function enhanceText() {
    const text = document.getElementById("inputText").value;
    const tone = document.getElementById("tone").value;
    const save = document.getElementById("saveHistory").checked;
    const fileInput = document.getElementById("fileInput").files[0];

    const formData = new FormData();
    formData.append("text", text);
    formData.append("tone", tone);
    formData.append("save", save);
    if (fileInput) formData.append("file", fileInput);

    const res = await fetch(API + "/enhance", {
        method: "POST",
        headers: {
            Authorization: "Bearer " + getToken()
        },
        body: formData
    });

    const data = await res.json();

    document.getElementById("originalOutput").innerText = data.original;
    document.getElementById("enhancedOutput").innerText = data.enhanced;

    document.getElementById("stats").innerHTML =
        `Word Count: ${data.wordCount} <br>
         Character Count: ${data.charCount} <br>
         Readability Score: ${data.readability}`;
}

async function loadHistory() {
    const res = await fetch(API + "/history", {
        headers: { Authorization: "Bearer " + getToken() }
    });

    const data = await res.json();
    const container = document.getElementById("historyList");

    container.innerHTML = "";
    data.forEach(item => {
        container.innerHTML += `
            <div class="output">
                <b>Tone:</b> ${item.tone}<br>
                <b>Date:</b> ${new Date(item.created_at).toLocaleString()}<br>
                <b>Original:</b><br>${item.original_text}<br>
                <b>Enhanced:</b><br>${item.enhanced_text}
            </div>
        `;
    });
}

async function loadAdmin() {
    const res = await fetch(API + "/admin/stats", {
        headers: { Authorization: "Bearer " + getToken() }
    });

    const data = await res.json();

    document.getElementById("adminStats").innerHTML =
        `Total Users: ${data.totalUsers}<br>
         Total Texts Processed: ${data.totalTexts}<br>
         Most Used Tone: ${data.mostUsedTone}`;
}

if (window.location.pathname.includes("history.html")) loadHistory();
if (window.location.pathname.includes("admin.html")) loadAdmin();