
// ==========================================
// AUTHENTICATION / JWT HELPERS
// ==========================================

// Get JWT token from localStorage
function getAuthToken() {
    return localStorage.getItem("orderflow_token");
}


// Decode JWT payload
function decodeJwtPayload(token) {
    try {
        const part = token.split(".")[1]
            .replace(/-/g, "+")
            .replace(/_/g, "/");

        const base64 = part.padEnd(
            part.length + (4 - part.length % 4) % 4,
            "="
        );

        return JSON.parse(
            decodeURIComponent(
                atob(base64).split("").map(c =>
                    "%" + c.charCodeAt(0).toString(16).padStart(2, "0")
                ).join("")
            )
        );

    } catch (e) {
        console.error("Invalid JWT token:", e);
        return null;
    }
}


// Get currently logged-in user
function getCurrentUser() {

    const token = getAuthToken();

    if (!token) return null;

    const payload = decodeJwtPayload(token);

    if (!payload || (payload.exp && payload.exp * 1000 <= Date.now())) {
        clearAuthentication();
        return null;
    }

    return {
        email: payload.sub || "User",
        roles: Array.isArray(payload.roles) ? payload.roles : []
    };
}


// Check whether logged-in user has a specific role
function hasRole(role) {

    const user = getCurrentUser();

    if (!user) return false;

    return user.roles.includes("ROLE_" + role);
}


// Clear authentication details
function clearAuthentication() {

    localStorage.removeItem("orderflow_token");
    localStorage.removeItem("orderflow_user");

}


// Require authentication before accessing protected pages
function requireAuthentication() {

    if (!getCurrentUser()) {

        window.location.replace("login.html");

        return false;
    }

    return true;
}


// Logout user
function logout() {

    clearAuthentication();

    window.location.replace("login.html");

}


// ==========================================
// 1. ESCAPE HTML
// ==========================================

// Prevent HTML/JavaScript injection
function escapeHtml(value) {

    return String(value ?? "").replace(/[&<>"']/g, c => ({

        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"

    }[c]));

}


// ==========================================
// 2. COMMON API REQUEST FUNCTION
// ==========================================

// Common AJAX function for Spring Boot API requests
function apiRequest(options) {

    const settings = $.extend({

        dataType: "json",

        contentType: "application/json",

        beforeSend: null

    }, options);


    // Preserve caller's beforeSend function
    const callerBeforeSend = settings.beforeSend;


    // Attach JWT before sending the request
    settings.beforeSend = function (xhr, ajaxSettings) {

        const token = getAuthToken();

        if (token) {
            xhr.setRequestHeader(
                "Authorization",
                "Bearer " + token
            );
        }

        $("#apiDot").addClass("busy");

        if (typeof callerBeforeSend === "function") {
            callerBeforeSend.call(this, xhr, ajaxSettings);
        }

    };


    // Add API base URL
    settings.url = API_BASE_URL + options.url;


    // Send AJAX request
    return $.ajax(settings)

        .fail(xhr => {

            // Handle unauthorized requests
            if (xhr.status === 401) {

                clearAuthentication();

                // Redirect only if the user is not already on login page
                if (!window.location.pathname.endsWith("/login.html")) {

                    window.location.replace("login.html");

                }

            }

        })

        .always(() => {

            $("#apiDot").removeClass("busy");

        });

}


// ==========================================
// 3. SHOW TOAST MESSAGE
// ==========================================

function showToast(message, type = "success") {

    const id = "toast" + Date.now() + Math.random().toString(36).slice(2);


    const icon = type === "success"
        ? "check-circle"
        : type === "warning"
            ? "exclamation-triangle"
            : type === "info"
                ? "info-circle"
                : "x-circle";


    const toastType = type === "error" ? "danger" : type;


    const html = `
<div id="${id}"
class="toast align-items-center border-0 text-bg-${toastType}"
role="alert">

    <div class="d-flex">

    <div class="toast-body">

    <i class="bi bi-${icon} me-2"></i>

${escapeHtml(message)}

</div>

<button type="button"
        class="btn-close btn-close-white me-2 m-auto"
        data-bs-dismiss="toast">
</button>

</div>

</div>
`;


    $("#toastContainer").append(html);


    const el = document.getElementById(id);

    const toast = new bootstrap.Toast(el, {
        delay: 4000
    });


    toast.show();


    el.addEventListener("hidden.bs.toast", () => el.remove());

}


// ==========================================
// 4. BACKEND ERROR MESSAGE
// ==========================================

function backendError(xhr) {

    if (xhr.status === 0) {

        return "Cannot connect to Spring Boot. Check that the backend is running.";

    }


    const body = xhr.responseJSON || xhr.responseText;


    // Handle validation error arrays
    if (Array.isArray(body)) {

        return body.map(e =>
            `${e.key || "Field"}: ${e.errorMessage || "Invalid value"}`
        ).join(" · ");

    }


    // Handle JSON error objects
    if (body && typeof body === "object") {

        if (body.message) return body.message;

        if (body.error) return body.error;

        return Object.entries(body)
            .map(([k, v]) => `${k}: ${v}`)
            .join(" · ");

    }


    // Handle plain text errors
    if (typeof body === "string" && body.trim()) {

        try {

            const parsed = JSON.parse(body);

            if (parsed.message) return parsed.message;

            if (parsed.error) return parsed.error;

        } catch (e) {

            return body;

        }

    }


    return ({

        400: "The request contains invalid data.",
        401: "Unauthorized. Please log in again.",
        403: "You do not have permission to perform this action.",
        404: "The requested record was not found.",
        500: "The server encountered an error. Check the backend logs."

    })[xhr.status] || `Request failed (${xhr.status}).`;

}


// ==========================================
// 5. HANDLE API ERRORS
// ==========================================

function handleError(xhr, target) {

    const message = backendError(xhr);


    if (target) {

        $(target).html(`
<div class="alert alert-danger py-2 small mb-0">
    ${escapeHtml(message)}
</div>
`);

    }


    showToast(message, "error");

}


// ==========================================
// 6. BUTTON LOADING STATE
// ==========================================

function setButtonLoading($button, loading, label = "Please wait…") {

    if (loading) {

        $button
            .data("old-text", $button.html())
            .prop("disabled", true)
            .html(`
<span class="spinner-border spinner-border-sm me-2"></span>
${escapeHtml(label)}
`);

    } else {

        $button
            .prop("disabled", false)
            .html($button.data("old-text"));

    }

}


// ==========================================
// 7. DYNAMIC TABLE GENERATOR
// ==========================================

function renderTable(headers, rows) {

    if (!rows || !rows.length) {

        return `
<div class="empty-state compact">

    <i class="bi bi-inbox"></i>

<b>No records found</b>

<span>The API returned an empty result.</span>

</div>
`;

    }


    return `
<div class="table-responsive">

    <table class="table align-middle">

    <thead>
    <tr>
    ${headers.map(h => `<th>${h}</th>`).join("")}
</tr>
</thead>

<tbody>
${rows.join("")}
</tbody>

</table>

</div>
`;

}


// ==========================================
// 8. FORMAT CURRENCY
// ==========================================

function money(value) {

    const n = Number(value);

    if (Number.isFinite(n)) {

        return "₹" + n.toLocaleString("en-IN", {

            minimumFractionDigits: 2,
            maximumFractionDigits: 2

        });

    }

    return "—";

}


// ==========================================
// 9. FORMAT DATE
// ==========================================

function dateOnly(value) {

    if (!value) {

        return "—";

    }

    return String(value).slice(0, 10);

}


// ==========================================
// 10. CHECK BACKEND CONNECTION
// ==========================================

function checkApi() {

    $.ajax({

        // Public frontend resource
        url: API_BASE_URL + "/frontend/login.html",

        method: "GET",

        timeout: 5000

    })

    .done(() => {

        $("#apiStatus").text("API reachable");

        $("#apiDot")
            .removeClass("offline")
            .addClass("online");

    })

    .fail(() => {

        $("#apiStatus").text("API unavailable");

        $("#apiDot")
            .removeClass("online")
            .addClass("offline");

    });

}
