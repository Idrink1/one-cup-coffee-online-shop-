// script.js
document.addEventListener("DOMContentLoaded", function () {
  const chatbotContainer = document.getElementById("chatbot-container");
  const closeBtn = document.getElementById("close-btn");
  const sendBtn = document.getElementById("send-btn");
  const chatbotInput = document.getElementById("chatbot-input");
  const chatbotMessages = document.getElementById("chatbot-messages");

  const chatbotIcon = document.getElementById("chatbot-icon");
  const closeButton = document.getElementById("close-btn");

  // Toggle chatbot visibility when clicking the icon
  // Show chatbot when clicking the icon
  chatbotIcon.addEventListener("click", function () {
    chatbotContainer.classList.remove("hidden");
    chatbotIcon.style.display = "none"; // Hide chat icon
  });

  // Also toggle when clicking the close button
  closeButton.addEventListener("click", function () {
    chatbotContainer.classList.add("hidden");
    chatbotIcon.style.display = "flex"; // Show chat icon again
  });

  sendBtn.addEventListener("click", sendMessage);
  chatbotInput.addEventListener("keypress", function (e) {
    if (e.key === "Enter") {
      sendMessage();
    }
  });

  function sendMessage() {
    const userMessage = chatbotInput.value.trim();
    if (userMessage) {
      appendMessage("user", userMessage);
      chatbotInput.value = "";
      getBotResponse(userMessage);
    }
  }

  function appendMessage(sender, message) {
    const messageElement = document.createElement("div");
    messageElement.classList.add("message", sender);
    messageElement.textContent = message;
    chatbotMessages.appendChild(messageElement);
    chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
  }

  async function getBotResponse(userMessage) {
    const apiKey = "your-api-key"; // Replace with your OpenAI API key
    const apiUrl = "https://api.openai.com/v1/chat/completions";

    try {
      const response = await fetch(apiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-3.5-turbo",
          messages: [{ role: "user", content: userMessage }],
          max_tokens: 150,
        }),
      });

      const data = await response.json();
      const botMessage = data.choices[0].message.content;
      appendMessage("bot", botMessage);
    } catch (error) {
      console.error("Error fetching bot response:", error);
      appendMessage("bot", "Sorry, something went wrong. Please try again.");
    }
  }

  // --- Shared Cart Logic ---
  function getCart() {
    return JSON.parse(localStorage.getItem("cart")) || [];
  }
  function saveCart(cart) {
    localStorage.setItem("cart", JSON.stringify(cart));
  }
  function updateCartCount() {
    const cart = getCart();
    const count = cart.reduce((sum, item) => sum + item.qty, 0);
    const cartCount = document.getElementById("cart-count");
    if (cartCount) cartCount.textContent = count;
  }

  // --- Index Page Logic ---
  function setupProductCards() {
    document.querySelectorAll(".card").forEach((card) => {
      const decrementBtn = card.querySelector(".decrement");
      const incrementBtn = card.querySelector(".increment");
      const qtySpan = card.querySelector(".qty");
      const totalPriceSpan = card.querySelector(".total-price");
      if (!qtySpan) return;
      const price = parseInt(qtySpan.getAttribute("data-price"), 10);

      if (decrementBtn && incrementBtn && qtySpan && totalPriceSpan) {
        decrementBtn.addEventListener("click", function () {
          let qty = parseInt(qtySpan.textContent, 10);
          if (qty > 1) {
            qty--;
            qtySpan.textContent = qty;
            totalPriceSpan.textContent = qty * price + " FRW";
          }
        });
        incrementBtn.addEventListener("click", function () {
          let qty = parseInt(qtySpan.textContent, 10);
          qty++;
          qtySpan.textContent = qty;
          totalPriceSpan.textContent = qty * price + " FRW";
        });
      }

      const addToCartBtn = card.querySelector(".add-to-cart");
      if (addToCartBtn) {
        addToCartBtn.addEventListener("click", function () {
          const name = this.getAttribute("data-name");
          const price = parseInt(this.getAttribute("data-price"), 10);
          const qty = parseInt(qtySpan.textContent, 10);
          addToCart(name, price, qty);
          this.textContent = "Added!";
          setTimeout(() => {
            this.textContent = "add to cart";
          }, 1000);
        });
      }
    });
  }

  // --- Cart Page Logic ---
  function renderCartPage() {
    const cartTable = document.getElementById("cart-table");
    const cart = getCart();
    if (!cartTable) return;
    cartTable.innerHTML = "";
    let total = 0;
    if (cart.length === 0) {
      cartTable.innerHTML = `<tr><td colspan="5" style="text-align:center;">Your cart is empty.</td></tr>`;
      return;
    }
    cart.forEach((item, idx) => {
      const row = document.createElement("tr");
      row.innerHTML = `
            <td>${item.name}</td>
            <td>
                <button class="cart-decrement" data-idx="${idx}">-</button>
                <span class="cart-qty">${item.qty}</span>
                <button class="cart-increment" data-idx="${idx}">+</button>
            </td>
            <td>${item.price} FRW</td>
            <td class="cart-item-total">${item.price * item.qty} FRW</td>
            <td><button class="cart-remove" data-idx="${idx}">Remove</button></td>
        `;
      cartTable.appendChild(row);
      total += item.price * item.qty;
    });
    // Show total
    const totalRow = document.createElement("tr");
    totalRow.innerHTML = `<td colspan="3"><strong>Total</strong></td><td colspan="2"><strong>${total} FRW</strong></td>`;
    cartTable.appendChild(totalRow);

    // Add event listeners for increment/decrement/remove
    cartTable.querySelectorAll(".cart-increment").forEach((btn) => {
      btn.addEventListener("click", function () {
        const idx = parseInt(this.getAttribute("data-idx"), 10);
        cart[idx].qty++;
        saveCart(cart);
        renderCartPage();
        updateCartCount();
      });
    });
    cartTable.querySelectorAll(".cart-decrement").forEach((btn) => {
      btn.addEventListener("click", function () {
        const idx = parseInt(this.getAttribute("data-idx"), 10);
        if (cart[idx].qty > 1) {
          cart[idx].qty--;
          saveCart(cart);
          renderCartPage();
          updateCartCount();
        }
      });
    });
    cartTable.querySelectorAll(".cart-remove").forEach((btn) => {
      btn.addEventListener("click", function () {
        const idx = parseInt(this.getAttribute("data-idx"), 10);
        cart.splice(idx, 1);
        saveCart(cart);
        renderCartPage();
        updateCartCount();
      });
    });
  }

  updateCartCount();
  if (document.querySelector(".card")) setupProductCards();
  if (document.getElementById("cart-table")) renderCartPage();
});
