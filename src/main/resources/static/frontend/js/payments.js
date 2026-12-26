
// =========================================================
// 1. PAYMENT TABLE GENERATOR
// =========================================================

// Generates an HTML table containing payment records.

function paymentTable(data) {

    // Validate API response.
    if (!Array.isArray(data)) {
        data = [];
    }

    // Display message if no payments are found.
    if (data.length === 0) {

        return `
<div class="empty-line">
    No payment records found.
</div>
`;
    }

    return renderTable(

        // Table headings.
        [
            "Payment ID",
            "Order ID",
            "Amount",
            "Method",
            "Payment Date"
        ],

        // Generate a row for every payment.
        data.map(p => `

<tr>

<td>
#${escapeHtml(p.paymentId ?? "—")}
</td>

<td>
    #${escapeHtml(p.orderId ?? p.orderid ?? "—")}
</td>

<td>
    ${money(p.amount)}
</td>

<td>
    ${escapeHtml(p.paymentMethod || "—")}
</td>

<td>
    ${dateOnly(p.paymentDate ?? p.paymentdate)}
</td>

</tr>

`)

    );

}


// =========================================================
// 2. DOCUMENT READY
// =========================================================

$(function () {


    // =====================================================
    // 3. MAKE PAYMENT
    //
    // Event:
    // Triggered when the Make Payment form is submitted.
    //
    // API:
    // POST /payments/make
    //
    // Workflow:
    // 1. Prevent default form submission.
    // 2. Capture payment details.
    // 3. Validate payment information.
    // 4. Convert payment object into JSON.
    // 5. Send POST request to backend.
    // 6. Display success or error message.
    // 7. Reset form after successful payment.
    // =====================================================

    $("#makePaymentForm").on("submit", function (e) {

        e.preventDefault();


        // -------------------------------------------------
        // A. GET PAYMENT DETAILS
        // -------------------------------------------------

        const orderId = Number($("#makePaymentOrderId").val());

        const productId = Number($("#makePaymentProductId").val());

        const amount = Number($("#makePaymentAmount").val());

        const paymentMethod = $("#makePaymentMethod").val();


        // -------------------------------------------------
        // B. VALIDATE PAYMENT DETAILS
        // -------------------------------------------------

        if (!Number.isInteger(orderId) || orderId <= 0) {

            return showToast(
                "Enter a valid order ID.",
                "warning"
            );

        }

        if (!Number.isInteger(productId) || productId <= 0) {

            return showToast(
                "Enter a valid product ID.",
                "warning"
            );

        }

        if (!Number.isFinite(amount) || amount <= 0) {

            return showToast(
                "Enter a valid payment amount.",
                "warning"
            );

        }

        if (!paymentMethod) {

            return showToast(
                "Please select a payment method.",
                "warning"
            );

        }


        // -------------------------------------------------
        // C. CREATE PAYMENT OBJECT
        // -------------------------------------------------

        const payment = {

            orderid: orderId,

            productId: productId,

            amount: amount,

            paymentMethod: paymentMethod

        };


        // Select the payment button.
        const $button = $("#makePaymentButton");


        // Clear previous result.
        $("#makePaymentResult").empty();


        // Display loading state.
        setButtonLoading(
            $button,
            true,
            "Processing Payment..."
        );


        // -------------------------------------------------
        // D. SEND PAYMENT TO BACKEND
        // -------------------------------------------------

        apiRequest({

            url: "/payments/make",

            method: "POST",

            data: JSON.stringify(payment),

            dataType: "text"

        })


        // -------------------------------------------------
        // E. HANDLE SUCCESS RESPONSE
        // -------------------------------------------------

        .done(response => {

            const message = response ||
                "Payment processed successfully.";


            // Display success message.
            $("#makePaymentResult").html(`

<div class="alert alert-success py-2 small mb-0">

    <i class="bi bi-check-circle me-2"></i>

${escapeHtml(message)}

</div>

`);


            // Display toast notification.
            showToast(message, "success");


            // Reset payment form.
            $("#makePaymentForm")[0].reset();

        })


        // -------------------------------------------------
        // F. HANDLE FAILURE RESPONSE
        // -------------------------------------------------

        .fail(xhr => {

            handleError(
                xhr,
                "#makePaymentResult"
            );

        })


        // -------------------------------------------------
        // G. RESET BUTTON LOADING STATE
        // -------------------------------------------------

        .always(() => {

            setButtonLoading(
                $button,
                false
            );

        });

    });



    // =====================================================
    // 4. GET PAYMENTS BY STATUS
    //
    // API:
    // GET /payments/get-by-status?status=...
    //
    // Workflow:
    // 1. Get selected payment status.
    // 2. Display loading message.
    // 3. Send GET request.
    // 4. Display matching payments.
    // =====================================================

    $("#paymentStatusForm").on("submit", function (e) {

        e.preventDefault();


        // Get selected payment status.
        const status = $("#paymentStatus").val();


        // Validate status.
        if (!status) {

            return showToast(
                "Please select a payment status.",
                "warning"
            );

        }


        // Display loading message.
        $("#paymentStatusResults").html(`

<div class="loading-state">

    <span class="spinner-border spinner-border-sm"></span>

Loading payments…

</div>

`);


        // Send GET request.
        apiRequest({

            url: `/payments/get-by-status?status=${encodeURIComponent(status)}`,

            method: "GET"

        })


        // Handle success.
        .done(data => {

            $("#paymentStatusResults").html(
                paymentTable(data)
            );

        })


        // Handle failure.
        .fail(xhr => {

            handleError(
                xhr,
                "#paymentStatusResults"
            );

        });

    });



    // =====================================================
    // 5. GET PAYMENT HISTORY BY ORDER ID
    //
    // API:
    // GET /payments/get-payment-history?orderId=...
    //
    // Workflow:
    // 1. Get order ID.
    // 2. Validate order ID.
    // 3. Display loading message.
    // 4. Fetch payment history.
    // 5. Display payment records.
    // =====================================================

    $("#paymentHistoryForm").on("submit", function (e) {

        e.preventDefault();


        // Get order ID.
        const id = Number($("#paymentOrderId").val());


        // Validate order ID.
        if (!Number.isInteger(id) || id <= 0) {

            return showToast(
                "Enter a valid order ID.",
                "warning"
            );

        }


        // Display loading message.
        $("#paymentHistoryResults").html(`

    <div class="loading-state">

    <span class="spinner-border spinner-border-sm"></span>

Loading history…

</div>

`);


        // Fetch payment history.
        apiRequest({

            url: `/payments/get-payment-history?orderId=${encodeURIComponent(id)}`,

            method: "GET"

        })


        // Handle success.
        .done(data => {

            $("#paymentHistoryResults").html(
                paymentTable(data)
            );

        })


        // Handle failure.
        .fail(xhr => {

            handleError(
                xhr,
                "#paymentHistoryResults"
            );

        });

    });



    // =====================================================
    // 6. GET UNPAID ORDERS
    //
    // API:
    // GET /payments/get-unpaid-orders
    //
    // Workflow:
    // 1. User clicks Load Unpaid Orders.
    // 2. Display loading message.
    // 3. Fetch unpaid orders.
    // 4. Generate table.
    // =====================================================

    $("#loadUnpaid").on("click", function () {


        // Display loading message.
        $("#unpaidResults").html(`

    <div class="loading-state">

    <span class="spinner-border spinner-border-sm"></span>

Loading unpaid orders…

</div>

`);


        // Send GET request.
        apiRequest({

            url: "/payments/get-unpaid-orders",

            method: "GET"

        })


        // -------------------------------------------------
        // A. HANDLE SUCCESS RESPONSE
        // -------------------------------------------------

        .done(data => {

            // Validate API response.
            const orders = Array.isArray(data) ? data : [];


            // Display message if no unpaid orders exist.
            if (orders.length === 0) {

                $("#unpaidResults").html(`

<div class="empty-line">

    No unpaid orders found.

</div>

`);

                return;

            }


            // Generate unpaid orders table.
            $("#unpaidResults").html(

                renderTable(

                    [
                        "Order ID",
                        "Customer ID",
                        "Pending Amount"
                    ],

                    orders.map(o => `

<tr>

<td>
#${escapeHtml(o.orderId)}
</td>

<td>
    ${escapeHtml(o.customerId)}
</td>

<td class="fw-semibold">
    ${money(o.totalAmount)}
</td>

</tr>

`)

                )

            );

        })


        // -------------------------------------------------
        // B. HANDLE FAILURE RESPONSE
        // -------------------------------------------------

        .fail(xhr => {

            handleError(
                xhr,
                "#unpaidResults"
            );

        });

    });

});
