
// =====================================================
// PAGE TITLES
// =====================================================

// Stores the title of each page.
const pageTitles = {
    dashboard: "Dashboard",
    customers: "Customers",
    products: "Products",
    categories: "Categories",
    orders: "Orders",
    payments: "Payments",
    "my-orders": "My orders"
};


// =====================================================
// 1. DATE HELPER
// =====================================================

// Returns today's date in YYYY-MM-DD format using local time.
function getLocalDate() {
    const date = new Date();

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}


// =====================================================
// 2. NAVIGATION FUNCTION
// =====================================================

function navigate(page) {

    // Check whether the requested page exists.
    if (!pageTitles[page]) {
        page = hasRole("ADMIN") ? "dashboard" : "my-orders";
    }

    // Restrict ADMIN-only pages for normal users.
    if (
        !hasRole("ADMIN") &&
        ["dashboard", "customers", "categories", "payments"].includes(page)
    ) {
        page = "my-orders";
    }

    // Hide all pages.
    $(".page-section").removeClass("active");

    // Display the selected page.
    $("#page-" + page).addClass("active");

    // Remove active state from all navigation links.
    $(".side-nav .nav-link").removeClass("active");

    // Highlight the selected navigation link.
    $(`.side-nav [data-page="${page}"]`).addClass("active");

    // Update the page heading.
    $("#pageTitle").text(pageTitles[page]);

    // Update browser URL hash.
    if (window.location.hash !== "#" + page) {
        window.location.hash = page;
    }

    // Close sidebar on mobile.
    $("#sidebar").removeClass("show");

    // Load data according to selected page.
    if (page === "dashboard") {
        if (typeof loadDashboard === "function") {
            loadDashboard();
        }
    }

    if (page === "customers") {
        if (typeof loadCustomers === "function") {
            loadCustomers();
        }
    }

    if (page === "my-orders") {
        if (typeof loadMyOrders === "function") {
            loadMyOrders();
        } else {
            console.error("loadMyOrders() function is not defined.");
        }
    }

    if (page === "products") {
        if (typeof loadProducts === "function") {
            loadProducts();
        }
    }

    if (page === "categories") {
        if (typeof loadCategories === "function") {
            loadCategories();
        }
    }

    if (page === "orders") {
        if (typeof loadOrders === "function") {
            loadOrders();
        }
    }

    if (page === "payments") {
        if (typeof loadPayments === "function") {
            loadPayments();
        }
    }
}


// =====================================================
// 3. DOCUMENT READY FUNCTION
// =====================================================

$(function () {

    // -------------------------------------------------
    // A. DISPLAY TODAY'S DATE
    // -------------------------------------------------

    const currentDate = new Date();

    const formattedDate = new Intl.DateTimeFormat("en-IN", {
        dateStyle: "medium"
    }).format(currentDate);

    $("#todayLabel").text(formattedDate);


    // -------------------------------------------------
    // B. SET DEFAULT DATE VALUES
    // -------------------------------------------------

    // Get today's local date.
    const today = getLocalDate();

    // Set default ending dates.
    $("#orderDate, #dashTo, #orderTo").val(today);

    // Get the first day of the current month.
    const monthStart = new Date();

    monthStart.setDate(1);

    const firstDayOfMonth =
        monthStart.getFullYear() + "-" +
        String(monthStart.getMonth() + 1).padStart(2, "0") + "-" +
        String(monthStart.getDate()).padStart(2, "0");

    // Set default starting dates.
    $("#dashFrom, #orderFrom").val(firstDayOfMonth);


    // -------------------------------------------------
    // C. SIDEBAR NAVIGATION CLICK EVENT
    // -------------------------------------------------

    $(".side-nav [data-page]").on("click", function (e) {

        e.preventDefault();

        const selectedPage = $(this).data("page");

        navigate(selectedPage);

    });


    // -------------------------------------------------
    // D. NAVIGATION USING data-go ATTRIBUTE
    // -------------------------------------------------

    $("[data-go]").on("click", function () {

        const selectedPage = $(this).data("go");

        navigate(selectedPage);

    });


    // -------------------------------------------------
    // E. MOBILE SIDEBAR TOGGLE
    // -------------------------------------------------

    $("#menuToggle").on("click", () => {

        $("#sidebar").toggleClass("show");

    });


    // -------------------------------------------------
    // F. REFRESH CURRENT PAGE
    // -------------------------------------------------

    $("#refreshPage").on("click", () => {

        const currentPage = window.location.hash.replace("#", "");

        navigate(
            currentPage ||
            (hasRole("ADMIN") ? "dashboard" : "my-orders")
        );

    });


    // -------------------------------------------------
    // G. CUSTOMER SEARCH TYPE CHANGE EVENT
    // -------------------------------------------------

    $("#customerSearchType").on("change", function () {

        const searchType = this.value;

        $("#customerSearchValue")
            .attr(
                "placeholder",
                searchType === "id"
                    ? "Enter customer ID"
                    : "Enter email address"
            )
            .attr(
                "type",
                searchType === "id"
                    ? "number"
                    : "email"
            );

    });


    // -------------------------------------------------
    // H. PRODUCT SEARCH TYPE CHANGE EVENT
    // -------------------------------------------------

    $("#productSearchType").on("change", function () {

        const price = this.value === "price";

        // Show or hide To Price input.
        $("#productToWrap").toggleClass("d-none", !price);

        // Update label.
        $("#productValueWrap label").text(
            price ? "From price" : "Value"
        );

        // Set placeholders.
        const placeholders = {
            id: "Product ID",
            name: "Exact product name",
            category: "Category ID",
            price: "From price"
        };

        $("#productSearchValue").attr(
            "placeholder",
            placeholders[this.value] || "Enter value"
        );

    });


    // -------------------------------------------------
    // I. CHECK BACKEND API CONNECTION
    // -------------------------------------------------

    if (typeof checkApi === "function") {
        checkApi();
    }


    // -------------------------------------------------
    // J. INITIAL PAGE LOAD
    // -------------------------------------------------

    const initialPage = window.location.hash.replace("#", "");

    navigate(
        initialPage ||
        (hasRole("ADMIN") ? "dashboard" : "my-orders")
    );


    // -------------------------------------------------
    // K. HANDLE BROWSER BACK/FORWARD NAVIGATION
    // -------------------------------------------------

    $(window).on("hashchange", function () {

        const selectedPage = window.location.hash.replace("#", "");

        // Navigate only if a valid page exists.
        if (pageTitles[selectedPage]) {
            navigate(selectedPage);
        }

    });

});
