
// ==========================================
// 1. ORDER ITEMS ARRAY
// ==========================================

// Stores all products added to the current order.
// Each product contains:
// productId, quantity, price, productName.

let orderItems = [];


// ==========================================
// 2. RENDER ORDER ITEMS
// ==========================================

// Displays all added products on the webpage.
// Also calculates and displays the total order amount.

function renderOrderItems() {

    // Check whether the orderItems array is empty.
    if (!orderItems.length) {

        // Display message when no products are added.
        $("#orderItems").html(
            '<div class="empty-line">No products added yet.</div>'
        );

        // Set order total to zero.
        $("#orderTotal").text(money(0));

        return;
    }

    // Generate HTML for every product in the orderItems array.
    // map() loops through the array and creates an HTML element
    // for each product.

    $("#orderItems").html(

        orderItems.map((p, i) => `

<div class="order-item">

    <div>

    <b>${escapeHtml(p.productName || `Product #${p.productId}`)}</b>

<small>
    Qty ${p.quantity} · ${money(p.price)} each
</small>

</div>

<!-- Display subtotal for this product -->
<strong>
    ${money(p.price * p.quantity)}
</strong>

<!-- Button to remove this product -->
<button type="button"
        class="btn btn-sm btn-light remove-order-item"
        data-index="${i}">

    <i class="bi bi-x-lg"></i>

</button>

</div>

`).join("")

    );


    // Calculate total order amount.
    // reduce() adds the subtotal of every product.

    const total = orderItems.reduce(
        (sum, p) => sum + (p.price * p.quantity),
        0
    );


    // Display the calculated total.
    $("#orderTotal").text(money(total));

}


// ==========================================
// 3. RENDER SEARCHED ORDER ROWS
// ==========================================

// Displays orders returned by the date search API.
// This function is separate from dashboard.js.

function renderSearchedOrderRows(orders) {

    // Validate API response.
    if (!Array.isArray(orders)) {
        orders = [];
    }

    // Display message when no orders are found.
    if (orders.length === 0) {

        return `
<div class="empty-line">
    No orders found for the selected date range.
</div>
`;
    }

    // Generate order table rows.
    return renderTable(

        [
            "Order ID",
            "Customer",
            "Date",
            "Amount",
            "Status"
        ],

        orders.map(o => `

<tr>

<td class="fw-semibold">
    #${escapeHtml(o.orderId)}
</td>

<td>
    ${escapeHtml(o.customerId)}
</td>

<td>
    ${dateOnly(o.orderDate)}
</td>

<td>
    ${money(o.totalAmount)}
</td>

<td>
                    <span class="status-pill">
                        ${escapeHtml(o.status || "—")}
                    </span>
</td>

</tr>

`)

    );

}


// ==========================================
// 4. GET LOCAL DATE
// ==========================================

// Returns today's date in YYYY-MM-DD format.
// Avoids the UTC conversion issue of toISOString().

function getOrderLocalDate() {

    const today = new Date();

    const year = today.getFullYear();

    const month = String(today.getMonth() + 1).padStart(2, "0");

    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;

}


// ==========================================
// 5. DOCUMENT READY
// ==========================================

// This function runs after the HTML document is ready.
// All click and submit event handlers are registered here.

$(function () {


    // ======================================
    // 6. ADD PRODUCT TO ORDER
    // ======================================

    // Runs when the user clicks the Add Product button.

    $("#addOrderItem").on("click", function () {

        // Get product ID and quantity from input fields.
        // Number() converts input values into numbers.

        const id = Number($("#orderProductId").val());

        const qty = Number($("#orderQuantity").val());


        // Validate product ID and quantity.
        // Both values must be positive integers.

        if (
            !Number.isInteger(id) ||
            id <= 0 ||
            !Number.isInteger(qty) ||
            qty <= 0
        ) {

            return showToast(
                "Enter a valid product ID and quantity.",
                "warning"
            );

        }


        // ==================================
        // 7. FETCH PRODUCT FROM BACKEND
        // ==================================

        // Send GET request to Spring Boot.
        // The product ID is passed as a Path Variable.

        apiRequest({

            url: `/product/by-productId/${encodeURIComponent(id)}`,

            method: "GET"

        })


        // If the backend successfully returns the product:

        .done(p => {

            // Check whether the product exists.
            if (!p || !p.productId) {

                return showToast(
                    "Product not found.",
                    "error"
                );

            }


            // ==================================
            // 8. VALIDATE PRODUCT DETAILS
            // ==================================

            const productId = Number(p.productId);

            const price = Number(p.price);

            const stock = Number(p.stockQuantity);

            // Check whether product details are valid.
            if (
                !Number.isInteger(productId) ||
                !Number.isFinite(price) ||
                price < 0 ||
                !Number.isFinite(stock) ||
                stock < 0
            ) {

                return showToast(
                    "Invalid product information received from server.",
                    "error"
                );

            }


            // ==================================
            // 9. CHECK EXISTING ORDER ITEM
            // ==================================

            // find() searches the orderItems array.
            // If the product already exists, it returns that product.
            // Otherwise, it returns undefined.

            const existing = orderItems.find(
                x => Number(x.productId) === productId
            );


            // Calculate the total quantity after adding this product.
            const newQuantity = existing
                ? existing.quantity + qty
                : qty;


            // ==================================
            // 10. CHECK PRODUCT STOCK
            // ==================================

            // Check whether sufficient stock is available.
            // This also checks previously added quantities.

            if (newQuantity > stock) {

                return showToast(
                    `Only ${stock} units are currently in stock.`,
                    "warning"
                );

            }


            // ==================================
            // 11. ADD OR UPDATE ORDER ITEM
            // ==================================

            if (existing) {

                // If product already exists:
                // Increase its existing quantity.

                existing.quantity = newQuantity;

            } else {

                // If product does not exist:
                // Add a new product object to the array.

                orderItems.push({

                    productId: productId,

                    quantity: qty,

                    price: price,

                    productName: p.productName || `Product #${productId}`

                });

            }


            // Refresh the order items displayed on the webpage.
            renderOrderItems();


            // Clear product ID input after adding the product.
            $("#orderProductId").val("");


            // Reset quantity input to 1.
            $("#orderQuantity").val(1);

        })


        // If the GET request fails, handle the error.
        .fail(xhr => handleError(xhr));

    });


    // ======================================
    // 12. REMOVE PRODUCT FROM ORDER
    // ======================================

    // Event delegation:
    // Listen for clicks on remove buttons inside #orderItems.
    //
    // This works even though remove buttons are dynamically generated.

    $("#orderItems").on(
        "click",
        ".remove-order-item",
        function () {

            // Get the array index stored in the button's data-index attribute.
            const index = Number($(this).data("index"));


            // Check whether the index is valid.
            if (
                Number.isInteger(index) &&
                index >= 0 &&
                index < orderItems.length
            ) {

                // splice() removes one item from the array.
                orderItems.splice(index, 1);

            }


            // Refresh the displayed order items and total.
            renderOrderItems();

        }
    );


    // ======================================
    // 13. SUBMIT ORDER
    // ======================================

    // Runs when the user submits the order form.

    $("#orderForm").on("submit", function (e) {

        // Prevent the browser's default form submission.
        e.preventDefault();


        // Check whether at least one product is added.
        if (!orderItems.length) {

            return showToast(
                "Add at least one product to the order.",
                "warning"
            );

        }


        // ==================================
        // 14. VALIDATE CUSTOMER ID
        // ==================================

        const customerId = Number($("#orderCustomerId").val());

        if (
            !Number.isInteger(customerId) ||
            customerId <= 0
        ) {

            return showToast(
                "Enter a valid customer ID.",
                "warning"
            );

        }


        // ==================================
        // 15. VALIDATE ORDER DATE
        // ==================================

        const orderDate = $("#orderDate").val();

        if (!orderDate) {

            return showToast(
                "Please select an order date.",
                "warning"
            );

        }


        // ==================================
        // 16. CALCULATE TOTAL AMOUNT
        // ==================================

        // Calculate the total price of all products.

        const total = orderItems.reduce(
            (sum, p) => sum + (p.price * p.quantity),
            0
        );


        // ==================================
        // 17. CREATE ORDER DTO
        // ==================================

        // Collect all form values and order items.
        // Create a JavaScript object matching the backend DTO structure.

        const dto = {

            customerId: customerId,

            orderDate: orderDate,

            totalAmount: total,

            status: $("#orderStatus").val().trim(),

            // Convert orderItems into the productsList structure
            // expected by the Spring Boot backend.

            productsList: orderItems.map(p => ({

                productId: p.productId,

                quantity: p.quantity,

                price: p.price

            }))

        };


        // ==================================
        // 18. BUTTON LOADING STATE
        // ==================================

        // Select the Submit Order button.
        const $b = $("#submitOrder");


        // Disable the button and display loading spinner.
        setButtonLoading($b, true, "Submitting…");


        // ==================================
        // 19. SEND ORDER TO BACKEND
        // ==================================

        // Send POST request to Spring Boot.
        // JSON.stringify() converts the JavaScript object into JSON.

        apiRequest({

            url: "/order/add",

            method: "POST",

            data: JSON.stringify(dto),

            // Expect plain text response instead of JSON.
            dataType: "text"

        })


        // If the order is successfully created:

        .done(msg => {

            // Display success message returned by backend.
            showToast(
                msg || "Order created successfully.",
                "success"
            );


            // Clear all products from the orderItems array.
            orderItems = [];


            // Refresh the order items section.
            renderOrderItems();


            // Reset all form fields.
            $("#orderForm")[0].reset();


            // Set order date to today's local date.
            $("#orderDate").val(getOrderLocalDate());


            // Set default order status.
            $("#orderStatus").val("PENDING");

        })


        // If the POST request fails:
        .fail(xhr => handleError(xhr))


        // Whether successful or failed:
        .always(() => {

            // Enable the submit button again.
            setButtonLoading($b, false);

        });

    });


    // ======================================
    // 20. SEARCH ORDERS BY DATE RANGE
    // ======================================

    // Runs when the user submits the order date search form.

    $("#orderDateSearch").on("submit", function (e) {

        // Prevent normal form submission.
        e.preventDefault();


        // Get From Date and To Date from input fields.
        const from = $("#orderFrom").val();

        const to = $("#orderTo").val();


        // Validate whether both dates are selected.
        if (!from || !to) {

            return showToast(
                "Please select both dates.",
                "warning"
            );

        }


        // Validate date range.
        // YYYY-MM-DD strings can be compared lexicographically.

        if (from > to) {

            return showToast(
                "From date must not be after to date.",
                "warning"
            );

        }


        // ==================================
        // 21. SHOW LOADING MESSAGE
        // ==================================

        // Display loading spinner while fetching orders.

        $("#ordersResults").html(`

<div class="loading-state">

    <span class="spinner-border spinner-border-sm"></span>

Loading…

</div>

`);


        // ==================================
        // 22. FETCH ORDERS FROM BACKEND
        // ==================================

        // Send GET request.
        // Both dates are passed as Path Variables.

        apiRequest({

            url: `/order/get-order-between-dates/${encodeURIComponent(from)}/${encodeURIComponent(to)}`,

method: "GET"

})


// If backend successfully returns orders:

.done(data => {

    // Check whether the backend returned an array.
    const orders = Array.isArray(data) ? data : [];


    // Pass the returned data to renderSearchedOrderRows().
    $("#ordersResults").html(
        renderSearchedOrderRows(orders)
    );

})


    // If the request fails:
    // Display the error inside the orders results section.

    .fail(xhr => {

        handleError(xhr, "#ordersResults");

    });

});


// ======================================
// 23. INITIALIZE ORDER FORM
// ======================================

// Set today's date when the page loads.
$("#orderDate").val(getOrderLocalDate());


// Set default order status.
if (!$("#orderStatus").val()) {
    $("#orderStatus").val("PENDING");
}


// Render the initially empty order items section.
renderOrderItems();

});