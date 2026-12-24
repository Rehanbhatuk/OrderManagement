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
 // map() loops through the array and creates an HTML element for each product.

 $("#orderItems").html(

     orderItems.map((p, i) => `

            <div class="order-item">

                <div>

                    <b>Product #${escapeHtml(p.productId)}</b>

                    <small>
                        Qty ${p.quantity} · ${money(p.price)} each
                    </small>

                </div>

                <!-- Display subtotal for this product -->
                <strong>${money(p.price * p.quantity)}</strong>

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
// 3. DOCUMENT READY
// ==========================================

// This function runs after the HTML document is ready.
// All click and submit event handlers are registered here.

$(function () {


 // ======================================
 // 4. ADD PRODUCT TO ORDER
 // ======================================

 // Runs when the user clicks the Add Product button.

 $("#addOrderItem").on("click", function () {

  // Get product ID and quantity from input fields.
  // Number() converts input values into numbers.

  const id = Number($("#orderProductId").val());
  const qty = Number($("#orderQuantity").val());


  // Validate product ID and quantity.
  // Both values must be greater than zero.

  if (id <= 0 || qty <= 0) {

   return showToast(
       "Enter a valid product ID and quantity.",
       "warning"
   );

  }


  // ==================================
  // 5. FETCH PRODUCT FROM BACKEND
  // ==================================

  // Send GET request to Spring Boot.
  // The product ID is passed as a Path Variable.

  apiRequest({

   url: `/product/by-productId/${id}`,

   method: "GET"

  })


      // If the backend successfully returns the product:

      .done(p => {

       // Check whether the product exists.
       if (!p || !p.productId) {

        return showToast("Product not found.", "error");

       }


       // ==================================
       // 6. CHECK PRODUCT STOCK
       // ==================================

       // Check whether sufficient stock is available.

       if (Number(p.stockQuantity) < qty) {

        return showToast(
            `Only ${p.stockQuantity} units are currently in stock.`,
            "warning"
        );

       }


       // ==================================
       // 7. CHECK EXISTING ORDER ITEM
       // ==================================

       // find() searches the orderItems array.
       // If the product already exists, it returns that product.
       // Otherwise, it returns undefined.

       const existing = orderItems.find(
           x => x.productId === p.productId
       );


       if (existing) {

        // If product already exists:
        // Increase its existing quantity.

        existing.quantity += qty;

       } else {

        // If product does not exist:
        // Add a new product object to the array.

        orderItems.push({

         productId: p.productId,

         quantity: qty,

         price: Number(p.price),

         productName: p.productName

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
 // 8. REMOVE PRODUCT FROM ORDER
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


      // splice() removes one item from the array at the given index.
      orderItems.splice(index, 1);


      // Refresh the displayed order items and total.
      renderOrderItems();

     }
 );



 // ======================================
 // 9. SUBMIT ORDER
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
  // 10. CALCULATE TOTAL AMOUNT
  // ==================================

  // Calculate the total price of all products.

  const total = orderItems.reduce(
      (s, p) => s + (p.price * p.quantity),
      0
  );


  // ==================================
  // 11. CREATE ORDER DTO
  // ==================================

  // Collect all form values and order items.
  // Create a JavaScript object matching the backend DTO structure.

  const dto = {

   customerId: Number($("#orderCustomerId").val()),

   orderDate: $("#orderDate").val(),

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
  // 12. BUTTON LOADING STATE
  // ==================================

  // Select the Submit Order button.
  const $b = $("#submitOrder");


  // Disable the button and display loading spinner.
  setButtonLoading($b, true, "Submitting…");



  // ==================================
  // 13. SEND ORDER TO BACKEND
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
       showToast(msg || "Order created successfully.");


       // Clear all products from the orderItems array.
       orderItems = [];


       // Refresh the order items section.
       renderOrderItems();


       // Reset all form fields.
       this.reset();


       // Set order date to today's date.
       $("#orderDate").val(
           new Date().toISOString().slice(0, 10)
       );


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
 // 14. SEARCH ORDERS BY DATE RANGE
 // ======================================

 // Runs when the user submits the order date search form.

 $("#orderDateSearch").on("submit", function (e) {

  // Prevent normal form submission.
  e.preventDefault();


  // Get From Date and To Date from input fields.
  const from = $("#orderFrom").val();

  const to = $("#orderTo").val();


  // Validate date range.
  // YYYY-MM-DD strings can be compared lexicographically.

  if (from > to) {

   return showToast(
       "From date must not be after to date.",
       "warning"
   );

  }


  // ==================================
  // 15. SHOW LOADING MESSAGE
  // ==================================

  // Display loading spinner while fetching orders.

  $("#ordersResults").html(`
            <div class="loading-state">

                <span class="spinner-border spinner-border-sm"></span>

                Loading…

            </div>
        `);



  // ==================================
  // 16. FETCH ORDERS FROM BACKEND
  // ==================================

  // Send GET request.
  // Both dates are passed as Path Variables.

  apiRequest({

   url: `/order/get-order-between-dates/${from}/${to}`,

   method: "GET"

  })


      // If backend successfully returns orders:

      .done(data => {

       // Pass the returned data to renderOrderRows().
       // This function generates HTML rows for the orders.

       $("#ordersResults").html(
           renderOrderRows(data || [])
       );

      })


      // If the request fails:
      // Display the error inside the orders results section.

      .fail(xhr => {

       handleError(xhr, "#ordersResults");

      });

 });


});