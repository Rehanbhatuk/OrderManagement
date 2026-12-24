
// Create a customer object using values from the form fields
function customerObject() {
    return {
        customerId: Number($("#customerId").val() || 0),

        firstName: $("#firstName").val().trim(),
        lastName: $("#lastName").val().trim(),
        email: $("#email").val().trim(),
        phoneNumber: $("#phoneNumber").val().trim(),

        password: $("#password").val(),

        registrationDate: $("#registrationDate").val() || null,
        status: $("#customerStatus").val()
    };
}


// Generate an HTML table row for a customer
function customerRow(c) {
    return `
<tr>
<td>#${escapeHtml(c.customerId || "—")}</td>

<td>
    <div class="fw-semibold">
        ${escapeHtml(c.firstName)} ${escapeHtml(c.lastName)}
    </div>
</td>

<td>${escapeHtml(c.email)}</td>

<td>${escapeHtml(c.phoneNumber)}</td>

<td>${dateOnly(c.registrationDate)}</td>

<td>${escapeHtml(c.role || "USER")}</td>

<td>
                <span class="status-pill ${
                    String(c.status || "ACTIVE").toUpperCase() === "ACTIVE"
                        ? "good"
                        : "muted-pill"
                }">
                    ${escapeHtml(c.status || "—")}
                </span>
</td>

<td>
    <button
        class="btn btn-sm btn-light edit-customer"
        data-customer='${escapeHtml(JSON.stringify(c))}'
        title="Edit">

        <i class="bi bi-pencil"></i>

    </button>
</td>
</tr>
`;
}


// Load all active customers from the backend API
function loadCustomers() {

    // Display loading indicator
    $("#customersTable").html(`
<tr>
<td colspan="8" class="table-placeholder">
    <span class="spinner-border spinner-border-sm me-2"></span>
Loading customers…
</td>
</tr>
`);

    // Send GET request to fetch active customers
    apiRequest({
        url: "/customer/get/active",
        method: "GET"
    })

    // Execute when API request succeeds
    .done(data => {

        $("#customersTable").html(
            (data || []).length
                ? data.map(customerRow).join("")
                : `
<tr>
<td colspan="8" class="table-placeholder">
    No active customers returned.
</td>
</tr>
`
        );

    })

    // Execute when API request fails
    .fail(xhr => {

        $("#customersTable").html(`
<tr>
<td colspan="8">
    ${escapeHtml(backendError(xhr))}
</td>
</tr>
`);

    });
}


// Display customer search result
function showCustomerResult(c) {

    const canEdit = Number(c.customerId) > 0;

    $("#customerSearchResult").html(`
<div class="customer-result">

    <div>
    <span class="result-label">Customer found</span>

<h5>
    ${escapeHtml(c.firstName)} ${escapeHtml(c.lastName)}
</h5>

<div class="muted">
    ${escapeHtml(c.email)} · ${escapeHtml(c.phoneNumber)}
</div>

<small>
    ID: ${escapeHtml(c.customerId || "Not returned")}
    · Role: ${escapeHtml(c.role || "USER")}
    · Status: ${escapeHtml(c.status || "Not returned")}
</small>
</div>

${canEdit ? `
                <button
                    class="btn btn-outline-primary btn-sm"
                    id="editFoundCustomer">

                    Edit details

                </button>
            ` : ""}

</div>
`);

    // Attach click event to edit button
    $("#editFoundCustomer").on("click", () => openEditCustomer(c));
}


// Open customer modal and populate it with existing customer details
function openEditCustomer(c) {

    $("#customerId").val(c.customerId || "");

    $("#firstName").val(c.firstName || "");
    $("#lastName").val(c.lastName || "");

    $("#email").val(c.email || "");
    $("#phoneNumber").val(c.phoneNumber || "");

    // Never populate an existing password
    $("#password").val("");

    $("#registrationDate").val(
        dateOnly(c.registrationDate) === "—"
            ? ""
            : dateOnly(c.registrationDate)
    );

    $("#customerStatus").val(c.status || "ACTIVE");

    // Update modal title
    $("#customerModalTitle").text("Update customer");

    // Display Bootstrap modal
    bootstrap.Modal
        .getOrCreateInstance(document.getElementById("customerModal"))
        .show();
}


// Execute code when the HTML document is fully loaded
$(function () {

    // Reload customers when reload button is clicked
    $("#reloadCustomers").on("click", loadCustomers);


    // Handle customer search form submission
    $("#customerSearch").on("submit", function (e) {

        e.preventDefault();

        const type = $("#customerSearchType").val();
        const value = $("#customerSearchValue").val().trim();

        if (!value) {
            showToast("Please enter a search value.", "error");
            return;
        }

        // Decide API endpoint based on search type
        const path = type === "id"
            ? `/customer/get-by-customerId/${encodeURIComponent(value)}`
            : `/customer/get-by-email/${encodeURIComponent(value)}`;

        // Display searching indicator
        $("#customerSearchResult").html(`
<div class="loading-state">
    <span class="spinner-border spinner-border-sm"></span>
Searching…
</div>
`);

        // Send GET request to search customer
        apiRequest({
            url: path,
            method: "GET"
        })

        // Handle successful response
        .done(c => {

            if (type === "id" && c) {
                c.customerId = Number(value);
            }

            showCustomerResult(c);

        })

        // Handle API errors
        .fail(xhr => {
            handleError(xhr, "#customerSearchResult");
        });

    });


    // Handle Add Customer button click
    $("#newCustomerBtn").on("click", () => {

        // Reset form fields
        $("#customerForm")[0].reset();

        // Clear customer ID
        $("#customerId").val("");

        // Update modal title
        $("#customerModalTitle").text("Add customer");

        // Clear previous validation errors
        $("#customerFormErrors").empty();

        // Clear search result
        $("#customerSearchResult").empty();

    });


    // Handle Edit button clicks inside customer table
    $("#customersTable").on("click", ".edit-customer", function () {

        try {

            // Retrieve customer object stored in data attribute
            const customer = JSON.parse($(this).attr("data-customer"));

            // Open edit modal
            openEditCustomer(customer);

        } catch (e) {

            showToast("Could not read customer details.", "error");

        }

    });


    // Handle customer form submission (Add / Update)
    $("#customerForm").on("submit", function (e) {

        e.preventDefault();

        // Collect form data
        const c = customerObject();

        // Determine whether this is an update or new customer
        const updating = !!c.customerId;

        // Password validation for new customers
        if (!updating && !c.password) {
            $("#customerFormErrors").text("Password is required.");
            return;
        }

        // Do not send an empty password during updates
        if (updating && !c.password) {
            delete c.password;
        }

        const $btn = $("#saveCustomer");

        // Clear previous validation errors
        $("#customerFormErrors").empty();

        // Show loading state
        setButtonLoading($btn, true, "Saving…");

        // Send POST request to backend
        apiRequest({

            // Select endpoint based on operation
            url: updating
                ? "/customer/update"
                : "/customer/register",

            method: "POST",

            // Convert customer object into JSON
            data: JSON.stringify(c),

            dataType: "text"

        })

        // Handle successful response
        .done(msg => {

            // Close customer modal
            bootstrap.Modal
                .getInstance(document.getElementById("customerModal"))
                ?.hide();

            // Display success message
            showToast(
                msg || (updating
                    ? "Customer updated."
                    : "Customer registered successfully.")
            );

            // Refresh customer table
            loadCustomers();

        })

        // Handle API errors
        .fail(xhr => {

            handleError(xhr, "#customerFormErrors");

        })

        // Always execute after request completes
        .always(() => {

            // Restore save button state
            setButtonLoading($btn, false);

        });

    });


    // Load customers when page opens
    loadCustomers();

});
