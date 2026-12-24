// =====================================================
// 1. PRODUCT CARD GENERATOR
// =====================================================

// Creates and returns an HTML card for a product.

function productCard(p) {

    // Check whether the product has low stock (5 or fewer items).
    const low = Number(p.stockQuantity) <= 5;

    return `

<div class="product-result">

    <div class="product-result-main">

    <div class="product-avatar">
    <i class="bi bi-box-seam"></i>
</div>

<div>

    <b>${escapeHtml(p.productName || "Product")}</b>

    <small>
        ID #${escapeHtml(p.productId)}
        · Category #${escapeHtml(p.categoryId)}
    </small>

    <small>
        ${escapeHtml(p.description || "No description")}
    </small>

</div>

</div>

<div class="product-result-meta">

    <b>${money(p.price)}</b>

    <span class="stock-pill ${low ? "low-stock" : ""}">
                    ${escapeHtml(p.stockQuantity)} in stock
                </span>

</div>

</div>

`;
}


// =====================================================
// 2. DOCUMENT READY
// =====================================================

// Execute when the DOM is fully loaded.

$(function () {


    // -----------------------------------------
    // 3. PRODUCT SEARCH
    // -----------------------------------------

    $("#productSearch").on("submit", function (e) {

        // Prevent the default form submission.
        e.preventDefault();


        // Get search type and input value.
        const type = $("#productSearchType").val();

        const v = $("#productSearchValue").val().trim();


        // Variable to store API URL.
        let url;


        // -------------------------------------
        // A. VALIDATE SEARCH INPUT
        // -------------------------------------

        if (!v) {

            return showToast("Please enter a search value.", "warning");

        }


        // -------------------------------------
        // B. SEARCH PRODUCT BY ID
        // -------------------------------------

        if (type === "id") {

            const id = Number(v);

            if (!Number.isInteger(id) || id <= 0) {

                return showToast("Enter a valid product ID.", "warning");

            }

            url = `/product/by-productId/${encodeURIComponent(id)}`;

        }


            // -------------------------------------
            // C. SEARCH PRODUCT BY NAME
        // -------------------------------------

        else if (type === "name") {

            url = `/product/by-name/${encodeURIComponent(v)}`;

        }


            // -------------------------------------
            // D. SEARCH PRODUCTS BY CATEGORY ID
        // -------------------------------------

        else if (type === "category") {

            const categoryId = Number(v);

            if (!Number.isInteger(categoryId) || categoryId <= 0) {

                return showToast("Enter a valid category ID.", "warning");

            }

            url = `/product/by-category/${encodeURIComponent(categoryId)}`;

        }


            // -------------------------------------
            // E. SEARCH PRODUCTS BY PRICE RANGE
        // -------------------------------------

        else if (type === "price") {

            const from = Number(v);

            const to = Number($("#productToValue").val());


            // Validate price range.
            if (!Number.isFinite(from) || !Number.isFinite(to) || from < 0 || to < 0 || from > to) {

                return showToast("Enter a valid price range.", "warning");

            }

            url = `/product/between-price?fromPrice=${encodeURIComponent(from)}&toPrice=${encodeURIComponent(to)}`;

        }


            // -------------------------------------
            // F. INVALID SEARCH TYPE
        // -------------------------------------

        else {

            return showToast("Invalid product search type.", "warning");

        }


        // -----------------------------------------
        // 4. DISPLAY LOADING ANIMATION
        // -----------------------------------------

        $("#productsResults").html(`

<div class="loading-state">

    <span class="spinner-border spinner-border-sm"></span>

Loading products…

</div>

`);


        // -----------------------------------------
        // 5. SEND GET REQUEST TO BACKEND
        // -----------------------------------------

        apiRequest({

            url: url,

            method: "GET"

        })


            // -----------------------------------------
            // 6. HANDLE SUCCESSFUL RESPONSE
            // -----------------------------------------

            .done(data => {

                // Convert response into an array.
                const products = Array.isArray(data) ? data : (data ? [data] : []);


                // Display product cards or empty message.
                $("#productsResults").html(products.length

                    ? products.map(productCard).join("")

                    : `

<div class="empty-state compact">

    <i class="bi bi-search"></i>

<b>No products found</b>

</div>

`);

            })


            // -----------------------------------------
            // 7. HANDLE API ERRORS
            // -----------------------------------------

            .fail(xhr => {

                handleError(xhr, "#productsResults");

            });

    });


    // -----------------------------------------
    // 8. ADD NEW PRODUCT
    // -----------------------------------------

    $("#productForm").on("submit", function (e) {

        // Prevent page reload.
        e.preventDefault();


        // -------------------------------------
        // A. COLLECT PRODUCT DETAILS
        // -------------------------------------

        const p = {

            productName: $("#productName").val().trim(),

            description: $("#productDescription").val().trim(),

            categoryId: Number($("#productCategoryId").val()),

            price: Number($("#productPrice").val()),

            stockQuantity: Number($("#productStock").val())

        };


        // -------------------------------------
        // B. VALIDATE PRODUCT DETAILS
        // -------------------------------------

        if (!p.productName) {

            return showToast("Product name is required.", "warning");

        }

        if (!Number.isInteger(p.categoryId) || p.categoryId <= 0) {

            return showToast("Enter a valid category ID.", "warning");

        }

        if (!Number.isFinite(p.price) || p.price < 0) {

            return showToast("Enter a valid product price.", "warning");

        }

        if (!Number.isInteger(p.stockQuantity) || p.stockQuantity < 0) {

            return showToast("Enter a valid stock quantity.", "warning");

        }


        // -------------------------------------
        // C. GET SUBMIT BUTTON
        // -------------------------------------

        const $b = $(this).find("button[type=submit]");


        // Show loading state on button.
        setButtonLoading($b, true, "Creating…");


        // -------------------------------------
        // D. SEND POST REQUEST
        // -------------------------------------

        apiRequest({

            url: "/product/add",

            method: "POST",

            data: JSON.stringify(p),

            dataType: "text"

        })


            // -------------------------------------
            // E. HANDLE SUCCESSFUL CREATION
            // -------------------------------------

            .done(() => {

                // Close product modal.
                const modalElement = document.getElementById("productModal");

                const modalInstance = modalElement ? bootstrap.Modal.getInstance(modalElement) : null;

                modalInstance?.hide();


                // Reset form fields.
                $("#productForm")[0].reset();


                // Clear previous errors.
                $("#productFormErrors").empty();


                // Show success notification.
                showToast("Product added successfully.", "success");


                // Refresh existing product results if a search is available.
                $("#productSearch").trigger("submit");

            })


            // -------------------------------------
            // F. HANDLE ERRORS
            // -------------------------------------

            .fail(xhr => {

                handleError(xhr, "#productFormErrors");

            })


            // -------------------------------------
            // G. RESET BUTTON LOADING STATE
            // -------------------------------------

            .always(() => {

                setButtonLoading($b, false);

            });

    });


    // -----------------------------------------
    // 9. UPDATE PRODUCT STOCK
    // -----------------------------------------

    $("#stockForm").on("submit", function (e) {

        // Prevent default form submission.
        e.preventDefault();


        // -------------------------------------
        // A. GET FORM VALUES
        // -------------------------------------

        const productId = Number($("#stockProductId").val());

        const newStock = Number($("#newStock").val());


        // -------------------------------------
        // B. VALIDATE STOCK DETAILS
        // -------------------------------------

        if (!Number.isInteger(productId) || productId <= 0) {

            return showToast("Enter a valid product ID.", "warning");

        }

        if (!Number.isInteger(newStock) || newStock < 0) {

            return showToast("Enter a valid stock quantity.", "warning");

        }


        // -------------------------------------
        // C. GET SUBMIT BUTTON
        // -------------------------------------

        const $b = $(this).find("button[type=submit]");


        // Show loading state.
        setButtonLoading($b, true, "Updating…");


        // -------------------------------------
        // D. SEND POST REQUEST
        // -------------------------------------

        apiRequest({

            url: `/product/update/stock?productId=${encodeURIComponent(productId)}&newStock=${encodeURIComponent(newStock)}`,

            method: "POST",

            data: "",

            dataType: "text"

        })


            // -------------------------------------
            // E. HANDLE SUCCESSFUL STOCK UPDATE
            // -------------------------------------

            .done(() => {

                showToast("Stock quantity updated successfully.", "success");


                // Reset stock form.
                $("#stockForm")[0].reset();


                // Refresh product results if a search is available.
                $("#productSearch").trigger("submit");

            })


            // -------------------------------------
            // F. HANDLE API ERRORS
            // -------------------------------------

            .fail(xhr => {

                handleError(xhr);

            })


            // -------------------------------------
            // G. RESET BUTTON LOADING STATE
            // -------------------------------------

            .always(() => {

                setButtonLoading($b, false);

            });

    });

});
