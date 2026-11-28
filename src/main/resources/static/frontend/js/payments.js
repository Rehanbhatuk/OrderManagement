/* =========================================================
   1. PAYMENT TABLE GENERATOR
========================================================= */

function paymentTable(data) {

    return renderTable(
        ["Payment ID", "Order ID", "Amount", "Method", "Payment date"],

        (data || []).map(p => `
<tr>
<td>#${escapeHtml(p.paymentId)}</td>
<td>#${escapeHtml(p.orderid)}</td>
<td>${money(p.amount)}</td>
<td>${escapeHtml(p.paymentMethod)}</td>
<td>${dateOnly(p.paymentdate)}</td>
</tr>
`)
    );
}


/* =========================================================
   2. DOCUMENT READY
========================================================= */

$(function () {


    /* =====================================================
       3. MAKE PAYMENT

       Event:
       Triggered when the Make Payment form is submitted.

       API:
       POST /payments/make

       Workflow:
       1. Prevent default form submission.
       2. Capture payment details.
       3. Convert payment object into JSON.
       4. Send POST request to backend.
       5. Display success or error message.
       6. Reset form after successful payment.
    ===================================================== */

    $("#makePaymentForm").on("submit", function (e) {

        e.preventDefault();

        const payment = {
            orderid: Number($("#makePaymentOrderId").val()),
            productId: Number($("#makePaymentProductId").val()),
            amount: Number($("#makePaymentAmount").val()),
            paymentMethod: $("#makePaymentMethod").val()
        };

        const $button = $("#makePaymentButton");

        $("#makePaymentResult").empty();

        setButtonLoading($button, true, "Processing Payment...");

        apiRequest({
            url: "/payments/make",
            method: "POST",
            data: JSON.stringify(payment),
            dataType: "text"
        })

            .done(response => {

                const message = response || "Payment processed successfully.";

                $("#makePaymentResult").html(`
                <div class="alert alert-success py-2 small mb-0">
                    <i class="bi bi-check-circle me-2"></i>
                    ${escapeHtml(message)}
                </div>
            `);

                showToast(message, "success");

                $("#makePaymentForm")[0].reset();

            })

            .fail(xhr => {

                handleError(xhr, "#makePaymentResult");

            })

            .always(() => {

                setButtonLoading($button, false);

            });

    });



    /* =====================================================
       4. GET PAYMENTS BY STATUS
    ===================================================== */

    $("#paymentStatusForm").on("submit", function (e) {

        e.preventDefault();

        const status = $("#paymentStatus").val();

        $("#paymentStatusResults").html(`
            <div class="loading-state">
                <span class="spinner-border spinner-border-sm"></span>
                Loading payments…
            </div>
        `);

        apiRequest({
            url: `/payments/get-by-status?status=${encodeURIComponent(status)}`,
            method: "GET"
        })

            .done(data => {

                $("#paymentStatusResults").html(
                    paymentTable(data)
                );

            })

            .fail(xhr => {

                handleError(xhr, "#paymentStatusResults");

            });

    });



    /* =====================================================
       5. GET PAYMENT HISTORY BY ORDER ID
    ===================================================== */

    $("#paymentHistoryForm").on("submit", function (e) {

        e.preventDefault();

        const id = $("#paymentOrderId").val();

        $("#paymentHistoryResults").html(`
            <div class="loading-state">
                <span class="spinner-border spinner-border-sm"></span>
                Loading history…
            </div>
        `);

        apiRequest({
            url: `/payments/get-payment-history?orderId=${encodeURIComponent(id)}`,
            method: "GET"
        })

            .done(data => {

                $("#paymentHistoryResults").html(
                    paymentTable(data)
                );

            })

            .fail(xhr => {

                handleError(xhr, "#paymentHistoryResults");

            });

    });



    /* =====================================================
       6. GET UNPAID ORDERS
    ===================================================== */

    $("#loadUnpaid").on("click", function () {

        $("#unpaidResults").html(`
            <div class="loading-state">
                <span class="spinner-border spinner-border-sm"></span>
                Loading unpaid orders…
            </div>
        `);

        apiRequest({
            url: "/payments/get-unpaid-orders",
            method: "GET"
        })

            .done(data => {

                $("#unpaidResults").html(

                    renderTable(
                        ["Order ID", "Customer ID", "Pending amount"],

                        (data || []).map(o => `
<tr>
<td>#${escapeHtml(o.orderId)}</td>
<td>${escapeHtml(o.customerId)}</td>
<td class="fw-semibold">${money(o.totalAmount)}</td>
</tr>
`)
                    )

                );

            })

            .fail(xhr => {

                handleError(xhr, "#unpaidResults");

            });

    });

});