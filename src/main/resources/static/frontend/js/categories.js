
// =====================================================
// CATEGORY FORM SUBMISSION
// =====================================================

$(function () {

    $("#categoryForm").on("submit", function (e) {

        // Prevent default form submission
        e.preventDefault();

        // Collect category details
        const category = {
            categoryName: $("#categoryName").val().trim(),
            description: $("#categoryDescription").val().trim(),
            activeStatus: $("#categoryStatus").val()
        };

        // Validate category name
        if (!category.categoryName) {
            showToast("Category name is required.", "error");
            return;
        }

        // Get submit button
        const $btn = $(this).find("button[type=submit]");

        // Clear previous errors
        $("#categoryFormErrors").empty();

        // Show loading state
        setButtonLoading($btn, true, "Creating…");

        // Send POST request to backend
        apiRequest({

            url: "/add/category",

            method: "POST",

            data: JSON.stringify(category),

            dataType: "text"

        })

        // Handle successful response
        .done(msg => {

            // Reset form
            this.reset();

            // Display success message
            showToast(msg || "Category created successfully.");

            // Refresh category list if function exists
            if (typeof loadCategories === "function") {
                loadCategories();
            }

        })

        // Handle API errors
        .fail(xhr => {

            handleError(xhr, "#categoryFormErrors");

        })

        // Execute after request completes
        .always(() => {

            // Restore submit button
            setButtonLoading($btn, false);

        });

    });

});
