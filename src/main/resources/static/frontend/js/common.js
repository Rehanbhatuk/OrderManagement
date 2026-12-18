
// ==========================================
// AUTHENTICATION / JWT HELPERS
// ==========================================
function getAuthToken() {
  return localStorage.getItem("orderflow_token");
}

function decodeJwtPayload(token) {
  try {
    const part = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(decodeURIComponent(atob(part).split("").map(c =>
      "%" + c.charCodeAt(0).toString(16).padStart(2, "0")
    ).join("")));
  } catch (e) {
    return null;
  }
}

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

function hasRole(role) {
  const user = getCurrentUser();
  return !!user && user.roles.includes("ROLE_" + role);
}

function clearAuthentication() {
  localStorage.removeItem("orderflow_token");
  localStorage.removeItem("orderflow_user");
}

function requireAuthentication() {
  if (!getCurrentUser()) {
    window.location.replace("login.html");
    return false;
  }
  return true;
}

function logout() {
  clearAuthentication();
  window.location.replace("login.html");
}

// ==========================================
// 1. ESCAPE HTML
// ==========================================

// Prevents HTML/JavaScript injection when displaying dynamic data.
// Converts special HTML characters into safe HTML entities.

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

// A common function for making AJAX requests to the Spring Boot backend.
// Instead of writing $.ajax() repeatedly, we can call apiRequest().

function apiRequest(options) {

  // Set default AJAX settings.
  // $.extend() combines default settings with the options provided by the caller.
  // If the caller provides the same property, their value overrides the default.

  const settings = $.extend({

    dataType: "json",                  // Expect JSON response from backend.
    contentType: "application/json",   // Send JSON data to backend.

    // This function runs just before the AJAX request is sent.
    beforeSend: function (xhr) {
      // Spring Security Resource Server expects: Authorization: Bearer <JWT>
      const token = localStorage.getItem("orderflow_token");
      if (token) xhr.setRequestHeader("Authorization", "Bearer " + token);
      $("#apiDot").addClass("busy");
    }

  }, options);


  // Add the backend base URL before the endpoint.
  // Example:
  // API_BASE_URL = "http://localhost:8080"
  // options.url = "/add/customer"
  // Final URL = "http://localhost:8080/add/customer"

  const callerBeforeSend = options.beforeSend;
  settings.beforeSend = function (xhr, settings) {
    const token = localStorage.getItem("orderflow_token");
    if (token) xhr.setRequestHeader("Authorization", "Bearer " + token);
    $("#apiDot").addClass("busy");
    if (typeof callerBeforeSend === "function") callerBeforeSend.call(this, xhr, settings);
  };

  settings.url = API_BASE_URL + options.url;


  // Send the AJAX request and return its result.
  // always() executes whether the request succeeds or fails.

  return $.ajax(settings).always(() => {

    // Remove busy class after the request completes.
    $("#apiDot").removeClass("busy");

  });

}


// ==========================================
// 3. SHOW TOAST MESSAGE
// ==========================================

// Displays a small notification on the screen.
// Example: Customer added successfully!
// type can be success, error, warning or info.

function showToast(message, type = "success") {

  // Generate a unique ID for every toast.
  // Date.now() returns the current timestamp.
  const id = "toast" + Date.now();


  // Select an icon based on the message type.
  const icon = type === "success"
      ? "check-circle"
      : type === "warning"
          ? "exclamation-triangle"
          : "x-circle";


  // Create toast HTML dynamically using template literals.
  // escapeHtml() prevents unsafe HTML from being inserted through the message.

  const html = `
        <div id="${id}" 
             class="toast align-items-center border-0 text-bg-${type === "error" ? "danger" : type}" 
             role="alert">

            <div class="d-flex">

                <div class="toast-body">

                    <i class="bi bi-${icon} me-2"></i>

                    ${escapeHtml(message)}

                </div>

                <button type="button"
                        class="btn-close ${type === "error" || type === "success" || type === "warning" ? "btn-close-white" : ""} me-2 m-auto"
                        data-bs-dismiss="toast">
                </button>

            </div>

        </div>
    `;


  // Add the newly created toast HTML inside the toast container.
  $("#toastContainer").append(html);


  // Find the newly created toast element using its unique ID.
  const el = document.getElementById(id);


  // Create a Bootstrap toast object.
  // delay: 4000 means the toast stays visible for 4 seconds.
  const toast = new bootstrap.Toast(el, {
    delay: 4000
  });


  // Display the toast notification.
  toast.show();


  // Remove the toast HTML from the page after it disappears.
  el.addEventListener("hidden.bs.toast", () => el.remove());

}


// ==========================================
// 4. BACKEND ERROR MESSAGE
// ==========================================

// Extracts a meaningful error message from the Spring Boot response.
// xhr contains information about the failed AJAX request.

function backendError(xhr) {

  // Status 0 generally means the browser could not establish
  // a successful connection with the backend.
  if (xhr.status === 0) {

    return "Cannot connect to Spring Boot. Check that the backend is running and CORS is configured if needed.";

  }


  // Get the backend response.
  // Prefer responseJSON; otherwise, use responseText.
  const body = xhr.responseJSON || xhr.responseText;


  // If backend returns an array of validation errors:
  // Example:
  // [
  //   { "key": "email", "errorMessage": "Invalid email" },
  //   { "key": "name", "errorMessage": "Name is required" }
  // ]

  if (Array.isArray(body)) {

    return body.map(e =>
        `${e.key || "Field"}: ${e.errorMessage || "Invalid value"}`
    ).join(" · ");

  }


  // If backend returns a JSON object:
  // Example: { "message": "Customer not found" }

  if (body && typeof body === "object") {

    return Object.entries(body)
        .map(([k, v]) => `${k}: ${v}`)
        .join(" · ");

  }


  // If backend returns a plain text error message.
  if (typeof body === "string" && body.trim()) {

    return body;

  }


  // If no useful message is available,
  // display a default message based on HTTP status code.

  return ({
    400: "The request contains invalid data.",
    404: "The requested record was not found.",
    500: "The server encountered an error. Check the backend logs."

  })[xhr.status] || `Request failed (${xhr.status}).`;

}


// ==========================================
// 5. HANDLE API ERRORS
// ==========================================

// Handles errors when an AJAX request fails.
// Displays the error inside a specified HTML element
// and also shows a toast notification.

function handleError(xhr, target) {

  // Extract a readable error message.
  const message = backendError(xhr);


  // If a target element is provided,
  // display the error inside that element.
  // Example: target = "#customerError"

  if (target) {

    $(target).html(`
            <div class="alert alert-danger py-2 small mb-0">
                ${escapeHtml(message)}
            </div>
        `);

  }


  // Display the same error as a toast notification.
  showToast(message, "error");

}


// ==========================================
// 6. BUTTON LOADING STATE
// ==========================================

// Disables a button and displays a loading spinner
// while an API request is being processed.

function setButtonLoading($button, loading, label = "Please wait…") {

  if (loading) {

    // Save the original button HTML.
    // Disable the button to prevent multiple clicks.
    // Replace its content with a spinner and loading text.

    $button
        .data("old-text", $button.html())
        .prop("disabled", true)
        .html(`
                <span class="spinner-border spinner-border-sm me-2"></span>
                ${label}
            `);

  } else {

    // Enable the button again.
    // Restore its original HTML.

    $button
        .prop("disabled", false)
        .html($button.data("old-text"));

  }

}


// ==========================================
// 7. DYNAMIC TABLE GENERATOR
// ==========================================

// Generates an HTML table dynamically.
// headers = column names.
// rows = HTML table rows.

function renderTable(headers, rows) {

  // If there are no records, display an empty-state message.

  if (!rows || !rows.length) {

    return `
            <div class="empty-state compact">

                <i class="bi bi-inbox"></i>

                <b>No records found</b>

                <span>The API returned an empty result.</span>

            </div>
        `;

  }


  // Generate the table using the provided headers and rows.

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

// Converts a number into Indian currency format.
// Example: 15000 becomes ₹15,000.00

function money(value) {

  const n = Number(value);


  // Check whether the value is a valid number.
  if (Number.isFinite(n)) {

    return "₹" + n.toLocaleString("en-IN", {

      minimumFractionDigits: 2,
      maximumFractionDigits: 2

    });

  }


  // Return a dash if the value is invalid.
  return "—";

}


// ==========================================
// 9. FORMAT DATE
// ==========================================

// Extracts only the date portion from a date string.
// Example: 2026-12-07T10:30:00 becomes 2026-12-07.

function dateOnly(value) {

  if (!value) {

    return "—";

  }

  return String(value).slice(0, 10);

}


// ==========================================
// 10. CHECK BACKEND CONNECTION
// ==========================================

// Checks whether the Spring Boot backend is reachable.
// Uses an existing backend endpoint to test connectivity.

function checkApi() {

  $.ajax({

    // Send GET request to the backend.
    url: API_BASE_URL + "/product/between-price?fromPrice=0&toPrice=0",

    method: "GET",

    // Stop waiting after 5 seconds.
    timeout: 5000

  })


      // If the request succeeds:
      .done(() => {

        // Update API status text.
        $("#apiStatus").text("API reachable");

        // Add online class to API indicator.
        $("#apiDot").addClass("online");

      })


      // If the request fails:
      .fail(() => {

        // Update API status text.
        $("#apiStatus").text("API unavailable");

        // Remove online class from API indicator.
        $("#apiDot").removeClass("online");

      });

}