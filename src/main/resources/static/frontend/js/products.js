
// Creates and returns an HTML card for a product
function productCard(p) {

    // Check whether the product has low stock (5 or fewer items)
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


// Execute when the DOM is fully loaded
$(function () {

    // -----------------------------------------
    // 1. PRODUCT SEARCH
    // -----------------------------------------

    $("#productSearch").on("submit", function (e) {

        // Prevent the default form submission
        e.preventDefault();

        // Get search type and input value
        const type = $("#productSearchType").val();
        const v = $("#productSearchValue").val().trim();

        let url;

        // Search product by ID
        if (type === "id")
            url = `/product/by-productId/${encodeURIComponent(v)}`;

        // Search product by name
        if (type === "name")
            url = `/product/by-name/${encodeURIComponent(v)}`;

        // Search products by category ID
        if (type === "category")
            url = `/product/by-category/${encodeURIComponent(v)}`;

        // Search products within a price range
        if (type === "price") {

            const to = $("#productToValue").val();

            // Validate price range
            if (!to || Number(v) > Number(to))
                return showToast("Enter a valid price range.", "warning");

            url = `/product/between-price?fromPrice=${encodeURIComponent(v)}&toPrice=${encodeURIComponent(to)}`;
        }

        // Display loading animation
        $("#productsResults").html(`
<div class="loading-state">
    <span class="spinner-border spinner-border-sm"></span>
Loading products…
</div>
`);

        // Send GET request to backend
        apiRequest({
            url: url,
            method: "GET"
        })

        // Handle successful response
        .done(data => {

            // Convert response into an array
            const products = Array.isArray(data)
                ? data
                : (data ? [data] : []);

            // Display product cards or empty message
            $("#productsResults").html(

                products.length
                    ? products.map(productCard).join("")

                    : `
<div class="empty-state compact">
    <i class="bi bi-search"></i>
<b>No products found</b>
</div>
`
            );

        })

        // Handle API errors
        .fail(xhr => handleError(xhr, "#productsResults"));

    });


    // -----------------------------------------
    // 2. ADD NEW PRODUCT
    // -----------------------------------------

    $("#productForm").on("submit", function (e) {

        // Prevent page reload
        e.preventDefault();

        // Collect product details from form
        const p = {

            productName: $("#productName").val().trim(),

            description: $("#productDescription").val().trim(),

            categoryId: Number($("#productCategoryId").val()),

            price: Number($("#productPrice").val()),

            stockQuantity: Number($("#productStock").val())
        };

        // Get submit button
        const $b = $(this).find("button[type=submit]");

        // Show loading state on button
        setButtonLoading($b, true, "Creating…");

        // Send POST request to add product
        apiRequest({
            url: "/product/add",
            method: "POST",
            data: JSON.stringify(p),
            dataType: "text"
        })

        // Handle successful product creation
        .done(() => {

            // Close product modal
            bootstrap.Modal
                .getInstance(document.getElementById("productModal"))
                ?.hide();

            // Reset form fields
            this.reset();

            // Show success notification
            showToast("Product added successfully.");

        })

        // Handle errors
        .fail(xhr => handleError(xhr, "#productFormErrors"))

        // Remove button loading state
        .always(() => setButtonLoading($b, false));

    });


    // -----------------------------------------
    // 3. UPDATE PRODUCT STOCK
    // -----------------------------------------

    $("#stockForm").on("submit", function (e) {

        // Prevent default form submission
        e.preventDefault();

        // Get submit button
        const $b = $(this).find("button[type=submit]");

        // Show loading state
        setButtonLoading($b, true, "Updating…");

        // Send POST request to update stock
        apiRequest({

            url: `/product/update/stock?productId=${encodeURIComponent($("#stockProductId").val())}&newStock=${encodeURIComponent($("#newStock").val())}`,

            method: "POST",

            data: "",

            dataType: "text"

        })

        // Handle successful stock update
        .done(() => showToast("Stock quantity updated."))

        // Handle API errors
        .fail(xhr => handleError(xhr))

        // Reset button loading state
        .always(() => setButtonLoading($b, false));

    });

});
