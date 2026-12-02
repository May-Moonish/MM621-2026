const PrimaryDark = "#311915";
const PrimaryMid = "#B06649";
const PrimaryLight = "#E9C4B1";
const SecondaryDark = "#124E78";
const SecondaryLight = "#D2FDFF";

const Paper = "#FAF7F1";
const White = "#FFFFFF";
const Muted = "#746B66";
const Border = "#E9E1D8";
const Green = "#536B4E";

function preload() {
  lightClove = loadImage("assets/lightClove.png");
  Logo = loadImage("assets/logo.png");
}

const stores = [
  { name: "Green Table Market", type: "Produce · Grocery", distance: "0.4 mi", bags: 12, price: "$5.00", art: 0 },
  { name: "Community Harvest", type: "Community pantry", distance: "0.8 mi", bags: 8, price: "$3.00", art: 1 },
  { name: "Sunrise Bakery", type: "Bakery · Cafe", distance: "1.2 mi", bags: 6, price: "$4.00", art: 2 }
];

const products = [
  { id: "farm-box", name: "Seasonal produce box", note: "Fresh seasonal produce", price: 5.00, art: 0 },
  { id: "bakery-bag", name: "Bakery rescue bag", note: "Day-old bakery favorites", price: 4.00, art: 2 },
  { id: "pantry-box", name: "Pantry staples bundle", note: "Everyday kitchen essentials", price: 3.00, art: 1 }
];

let page = "home";
let cart = [];
let clickTargets = [];
let selectedRating = 0;
let selectedStore = stores[0];
let confirmationNumber = "CL-2048";
let orderPlaced = false;
let reviewNote = "";
let noteFocused = false;

function setup() {
  // Create the canvas and set up text properties
  const appCanvas = createCanvas(windowWidth, windowHeight);
  appCanvas.elt.tabIndex = 0;
  textFont("Arial");
  textAlign(LEFT, BASELINE);
}

function draw() {
  // Adjust canvas height if needed
  const neededHeight = getCanvasHeight();
  if (height !== neededHeight) resizeCanvas(windowWidth, neededHeight);
  background(Paper);
  clickTargets = [];
  // Draw the navigation bar
  drawNav();
// Draw the current page
  if (page === "home") drawHome();
  if (page === "store") drawStore();
  if (page === "cart") drawCart();
  if (page === "confirmation") drawConfirmation();
  if (page === "review") drawReview();
}

function windowResized() {
  // Adjust canvas size when the window is resized
  resizeCanvas(windowWidth, getCanvasHeight());
}

function getCanvasHeight() {
  // Calculate the height needed for the current page
  const w = min(windowWidth - 48, 1120);
  // Calculate the number of columns and rows for the store cards based on the window width
  const cols = w < 600 ? 1 : (w < 900 ? 2 : 3);
  const rows = ceil(stores.length / cols);
  // Calculate the height needed for the home, store, and cart pages based on their content
  const homeHeight = 100 + (w < 660 ? 190 : 205) + 36 + 62 + rows * 260 + 40;
  const storeHeight = 106 + 238 + products.length * (w < 560 ? 156 : 114) + 40;
  const cartHeight = 180 + 58 + cart.length * 82 + 20 + 60 + 150;
  const pageHeight = page === "home" ? homeHeight :
    (page === "store" ? storeHeight : (page === "cart" ? cartHeight : 620));
  return max(windowHeight, pageHeight);
}

function contentWidth() {
  // Calculate the content width based on window width, with a maximum of 1120px and minimum padding of 24px on each side
  return min(width - 48, 1120);
}

function contentLeft() {
  // Calculate the left position of the content area to center it horizontally
  return (width - contentWidth()) / 2;
}

function addTarget(x, y, w, h, action) {
  // Add a clickable target area for mouse interactions
  clickTargets.push({ x, y, w, h, action });
}

function button(label, x, y, w, h, action, options = {}) {
  // Draw a button with specified label, position, size, and action. Options can include fill color, text color, text size, and corner radius.
  const fillColor = options.fill || SecondaryDark;
  const color = options.color || White;
  const radius = options.radius === undefined ? 10 : options.radius;
  // Draw the button rectangle and label text
  noStroke();
  fill(fillColor);
  rect(x, y, w, h, radius);
  fill(color);
  textAlign(CENTER, CENTER);
  textSize(options.size || 14);
  textStyle(BOLD);
  text(label, x + w / 2, y + h / 2 + 1);
  textStyle(NORMAL);
  textAlign(LEFT, BASELINE);
  addTarget(x, y, w, h, action);
}

function drawNav() {
  // Draw the navigation bar at the top of the page
  noStroke();
  fill(SecondaryDark);
  rect(0, 0, width, 76);

  // Draw the logo and navigation buttons
  const x = max(24, contentLeft());
  image(lightClove, x, 20, 75, 25);
  
  image(Logo, x + 80, 15, 35, 35);
  addTarget(x, 10, 90, 56, () => { page = "home"; });

  const cartLabel = cart.length ? "Your bag  ·  " + cartCount() : "Your bag";
  // Draw the "Browse" button only if the window width is at least 390px
  if (width >= 390) {
    button("Browse", width - x - 222, 20, 84, 36, () => { page = "home"; }, {
      fill: Paper,
      color: PrimaryDark,
      size: 13
    });
  }

  // Draw the "Your bag" button with the current cart count
  button(cartLabel, width - x - 124, 20, 124, 36, () => { page = "cart"; }, {
    fill: SecondaryLight,
    color: PrimaryDark,
    size: 13
  });
}

function drawHome() {
  // Draw the home page with hero section and store cards
  const x = contentLeft();
  const w = contentWidth();
  const narrow = w < 660;
  const heroY = 100;
  const heroH = narrow ? 190 : 205;

  // Draw the hero section with background, title, subtitle, and button
  noStroke();
  fill(PrimaryLight);
  rect(x, heroY, w, heroH, 18);
  fill(PrimaryDark);
  textSize(w < 360 ? 22 : (w < 380 ? 24 : (narrow ? 29 : 38)));
  textStyle(BOLD);
  text("Good food, closer", x + 28, heroY + 58);
  text("to home.", x + 28, heroY + 99);
  textStyle(NORMAL);
  fill(Muted);
  textSize(15);
  text(w < 380 ? "Rescue surplus food nearby." : "Rescue surplus food from your neighborhood.", x + 30, heroY + 128);
  text(w < 380 ? "Great finds, less waste." : "Great finds, lower prices, less waste.", x + 30, heroY + 150);
  button("See today's finds", x + 30, heroY + heroH - 48, 146, 36, () => openStore(stores[0]), { size: 13 });

  // Draw food art illustrations on the right side of the hero section
  if (w >= 500) drawFoodArt(x + w - (narrow ? 90 : 230), heroY + heroH / 2, 0, narrow ? 92 : 176);
  if (!narrow) {
    drawFoodArt(x + w - 105, heroY + heroH / 2 + 22, 2, 110);
  }

  // Draw the "Find something good" section with store cards
  const sectionY = heroY + heroH + 36;
  fill(PrimaryDark);
  textSize(22);
  textStyle(BOLD);
  text("Find something good", x, sectionY + 22);
  textStyle(NORMAL);
  fill(Muted);
  textSize(13);
  text(w < 380 ? "Surplus from local shops and pantries" : "Fresh picks from local shops and community partners", x, sectionY + 44);

  // Draw the store cards in a responsive grid layout
  const cardY = sectionY + 62;
  const gap = 18;
  const cols = w < 600 ? 1 : (w < 900 ? 2 : 3);
  const cardW = (w - gap * (cols - 1)) / cols;
  const cardH = 246;
  // Loop through each store and draw its card in the appropriate position
  stores.forEach((store, i) => {
    const col = i % cols;
    const row = floor(i / cols);
    drawStoreCard(store, x + col * (cardW + gap), cardY + row * (cardH + 14), cardW, cardH);
  });
  // If an order has been placed, display a thank you message at the bottom of the page
  if (orderPlaced) {
    fill(Green);
    textSize(13);
    text("Thanks for rescuing food with clove — your review was sent.", x, height - 14);
  }
}

function openStore(store) {
  // Set the selected store and navigate to the store page
  selectedStore = store;
  page = "store";
}

function drawStoreCard(store, x, y, w, h) {
  // Draw a card for a store with its details and a button to view bags
  fill(White);
  stroke(Border);
  strokeWeight(1);
  rect(x, y, w, h, 14);
  noStroke();
  fill(store.art === 1 ? "#E9EFE3" : (store.art === 2 ? "#F7E6D8" : "#E8F0E9"));
  rect(x + 1, y + 1, w - 2, 116, 13, 13, 0, 0);
  drawFoodArt(x + w - 52, y + 57, store.art, 76);
  fill(PrimaryDark);
  textSize(17);
  textStyle(BOLD);
  text(store.name, x + 18, y + 144);
  textStyle(NORMAL);
  fill(Muted);
  textSize(12);
  text(store.type + "  ·  " + store.distance, x + 18, y + 165);
  fill(Green);
  textStyle(BOLD);
  textSize(12);
  text(store.bags + " surprise bags available", x + 18, y + 190);
  textStyle(NORMAL);
  fill(PrimaryDark);
  textSize(14);
  text("From " + store.price, x + 18, y + 220);
  button("View bags", x + w - 112, y + h - 43, 94, 30, () => openStore(store), {
    fill: "#F4EEE7",
    color: PrimaryDark,
    size: 12,
    radius: 8
  });
  addTarget(x, y, w, 116, () => openStore(store));
}

function drawStore() {
  // Draw the store page with details about the selected store and its available products
  const x = contentLeft();
  const w = contentWidth();
  const y = 106;
  fill(PrimaryMid);
  textSize(13);
  textStyle(BOLD);
  text("←  BACK TO NEARBY", x, y + 10);
  textStyle(NORMAL);
  addTarget(x, y - 10, 170, 34, () => { page = "home"; });

  // Draw the store details section with name, type, distance, and pickup information
  fill(PrimaryDark);
  textSize(w < 380 ? 24 : 32);
  textStyle(BOLD);
  text(selectedStore.name, x, y + 60);
  textStyle(NORMAL);
  fill(Muted);
  textSize(14);
  text(selectedStore.type + "  ·  " + selectedStore.distance + " away", x, y + 86);

  // Draw the pickup information section with background, title, and subtitle
  fill(SecondaryLight);
  noStroke();
  rect(x, y + 106, w, 74, 12);
  fill(PrimaryDark);
  textSize(14);
  textStyle(BOLD);
  text("Good food, rescued daily.", x + 20, y + 136);
  textStyle(NORMAL);
  fill(Muted);
  textSize(13);
  text(w < 400 ? "Pickup today, 4–6 pm." : "Pick up your surprise bag today between 4–6 pm.", x + 20, y + 158);
  fill(PrimaryDark);
  textSize(21);
  textStyle(BOLD);
  text("Today's surplus", x, y + 218);
  textStyle(NORMAL);

  // Draw the list of available products with their details and "Add to bag" buttons
  const productY = y + 238;
  const compact = w < 560;
  const rowH = compact ? 146 : 104;
  products.forEach((item, index) => {
    const py = productY + index * (rowH + 10);
    fill(White);
    stroke(Border);
    strokeWeight(1);
    rect(x, py, w, rowH, 12);
    noStroke();
    fill(item.art === 1 ? "#E9EFE3" : (item.art === 2 ? "#F7E6D8" : "#E8F0E9"));
    const artSize = compact ? 64 : 80;
    rect(x + 12, py + 12, artSize, artSize, 10);
    drawFoodArt(x + 12 + artSize / 2, py + 12 + artSize / 2, item.art, compact ? 44 : 52);
    fill(PrimaryDark);
    textSize(compact ? 13 : 15);
    textStyle(BOLD);
    text(item.name, x + (compact ? 88 : 108), py + (compact ? 34 : 39));
    textStyle(NORMAL);
    fill(Muted);
    textSize(12);
    text(item.note, x + (compact ? 88 : 108), py + (compact ? 55 : 61));
    fill(PrimaryDark);
    textStyle(BOLD);
    textSize(14);
    text("$" + item.price.toFixed(2), x + (compact ? 88 : 108), py + (compact ? 80 : 84));
    textStyle(NORMAL);
    button("Add to bag", x + w - 126, py + (compact ? 98 : 35), 108, 34, () => addToCart(item), { size: 12 });
  });
}

function drawCart() {
  // Draw the cart page with the list of items in the cart and order summary
  const x = contentLeft();
  const w = contentWidth();
  fill(PrimaryDark);
  textSize(30);
  textStyle(BOLD);
  text("Your bag", x, 126);
  textStyle(NORMAL);
  fill(Muted);
  textSize(14);
  text("A little good goes a long way.", x, 151);

  // Draw the cart panel with items, quantities, and order total
  const panelW = min(w, 720);
  const compact = panelW < 520;
  const y = 180;
  if (!cart.length) {
    fill(White);
    stroke(Border);
    rect(x, y, panelW, 200, 14);
    noStroke();
    fill(PrimaryDark);
    textAlign(CENTER, CENTER);
    textStyle(BOLD);
    textSize(18);
    text(panelW < 400 ? "Your bag is waiting for good food" : "Your bag is waiting for something good", x + panelW / 2, y + 70);
    textStyle(NORMAL);
    fill(Muted);
    textSize(14);
    text(panelW < 400 ? "Find a nearby food rescue to get started." : "Browse nearby surplus and find your first rescue.", x + panelW / 2, y + 102);
    textAlign(LEFT, BASELINE);
    button("Explore nearby", x + panelW / 2 - 67, y + 132, 134, 38, () => { page = "home"; }, { size: 13 });
    return;
  }

  // Draw the cart items with their details, quantities, and total price
  fill(White);
  stroke(Border);
  strokeWeight(1);
  rect(x, y, panelW, 58 + cart.length * 82, 14);
  noStroke();
  fill(PrimaryDark);
  textStyle(BOLD);
  textSize(14);
  text(selectedStore.name, x + 20, y + 30);
  textStyle(NORMAL);
  fill(Muted);
  textSize(12);
  text("Pickup today · 4–6 pm", x + 20, y + 48);


  // Draw each item in the cart with its name, price, quantity controls, and total price
  cart.forEach((entry, i) => {
    const rowY = y + 66 + i * 82;
    stroke(Border);
    line(x + 18, rowY, x + panelW - 18, rowY);
    noStroke();
    fill(PrimaryDark);
    textSize(14);
    textStyle(BOLD);
    text(compact && entry.name.length > 22 ? entry.name.slice(0, 20) + "…" : entry.name, x + 20, rowY + 27);
    textStyle(NORMAL);
    fill(Muted);
    textSize(12);
    text("$" + entry.price.toFixed(2) + " each", x + 20, rowY + (compact ? 59 : 48));
    fill(PrimaryDark);
    textAlign(CENTER, CENTER);
    textSize(17);
    text("−", x + panelW - (compact ? 124 : 124), rowY + (compact ? 59 : 35));
    textSize(13);
    text(String(entry.quantity), x + panelW - 91, rowY + (compact ? 59 : 35));
    textSize(17);
    text("+", x + panelW - 58, rowY + (compact ? 59 : 35));
    textAlign(LEFT, BASELINE);
    addTarget(x + panelW - 143, rowY + (compact ? 39 : 12), 35, compact ? 38 : 45, () => changeQuantity(entry.id, -1));
    addTarget(x + panelW - 75, rowY + (compact ? 39 : 12), 35, compact ? 38 : 45, () => changeQuantity(entry.id, 1));
    if (!compact) {
      fill(PrimaryDark);
      textSize(13);
      text("$" + (entry.price * entry.quantity).toFixed(2), x + panelW - 200, rowY + 38);
    }
  });

  // Draw the order summary section with total price and pickup information
  const summaryY = y + 58 + cart.length * 82 + 20;
  fill(PrimaryDark);
  textStyle(BOLD);
  textSize(16);
  text("Order total", x + 2, summaryY + 16);
  text("$" + cartTotal().toFixed(2), x + panelW - 74, summaryY + 16);
  textStyle(NORMAL);
  fill(Muted);
  textSize(12);
  text("No extra fees. Just rescued food.", x + 2, summaryY + 40);
  button("Continue to pickup", x, summaryY + 60, panelW, 46, () => placeOrder(), { size: 14 });
  fill(Muted);
  textAlign(CENTER, CENTER);
  textSize(11);
  text("Local pickup · 4–6 pm today", x + panelW / 2, summaryY + 124);
  textAlign(LEFT, BASELINE);
}

function drawConfirmation() {
  // Draw the order confirmation page with a success message and pickup details
  const x = contentLeft();
  const w = min(contentWidth(), 660);
  const y = 132;
  fill(White);
  stroke(Border);
  strokeWeight(1);
  rect(x, y, w, 400, 18);
  noStroke();
  fill("#E8F0E9");
  circle(x + w / 2, y + 74, 64);
  fill(Green);
  textAlign(CENTER, CENTER);
  textSize(32);
  text("✓", x + w / 2, y + 74);
  fill(PrimaryDark);
  textStyle(BOLD);
  textSize(w < 380 ? 22 : 27);
  text(w < 380 ? "Order confirmed!" : "Your order is confirmed!", x + w / 2, y + 136);
  textStyle(NORMAL);
  fill(Muted);
  textSize(14);
  text(w < 380 ? "Thanks for rescuing good food." : "Thanks for helping good food find a good home.", x + w / 2, y + 166);

  // Draw the pickup details section with background, title, and order information
  fill(Paper);
  rect(x + 28, y + 197, w - 56, 106, 12);
  fill(PrimaryDark);
  textAlign(LEFT, BASELINE);
  textStyle(BOLD);
  textSize(13);
  text("PICKUP DETAILS", x + 46, y + 224);
  textStyle(NORMAL);
  fill(Muted);
  textSize(w < 380 ? 11 : 13);
  text(selectedStore.name + (w < 380 ? "  ·  4–6 pm" : "  ·  Today, 4–6 pm"), x + 46, y + 249);
  text("Order " + confirmationNumber + "  ·  " + cartCount() + " item(s)", x + 46, y + 273);
  button("Review your order", x + 28, y + 324, w - 56, 46, () => { page = "review"; }, { size: 14 });
}

function drawReview() {
  // Draw the review page with rating stars, note input, and submit button
  const x = contentLeft();
  const w = min(contentWidth(), 660);
  const y = 128;
  fill(PrimaryDark);
  textSize(28);
  textStyle(BOLD);
  text("How did it go?", x, y);
  textStyle(NORMAL);
  fill(Muted);
  textSize(14);
  text(w < 380 ? "Help neighbors find food they’ll love." : "Your feedback helps neighbors find food they’ll love.", x, y + 25);

  // Draw the review panel with store name, order number, rating stars, note input, and submit button
  fill(White);
  stroke(Border);
  strokeWeight(1);
  rect(x, y + 48, w, 286, 16);
  noStroke();
  fill(PrimaryDark);
  textSize(16);
  textStyle(BOLD);
  text(selectedStore.name, x + 24, y + 84);
  textStyle(NORMAL);
  fill(Muted);
  textSize(12);
  text("Order " + confirmationNumber, x + 24, y + 105);
  fill(PrimaryDark);
  textSize(14);
  textAlign(CENTER, CENTER);
  for (let i = 1; i <= 5; i++) {
    fill(i <= selectedRating ? "#D79A45" : "#DED7D0");
    text("★", x + w / 2 - 74 + (i - 1) * 37, y + 157);
    addTarget(x + w / 2 - 92 + (i - 1) * 37, y + 132, 37, 48, () => { selectedRating = i; });
  }
  textAlign(LEFT, BASELINE);
  fill(Muted);
  textSize(13);
  text(w < 380 ? "How was your bag?" : "How was your pickup and surprise bag?", x + 24, y + 202);
  fill(Paper);
  stroke(Border);
  fill(noteFocused ? White : Paper);
  stroke(noteFocused ? SecondaryDark : Border);
  rect(x + 24, y + 218, w - 48, 52, 9);
  noStroke();
  fill(reviewNote ? PrimaryDark : Muted);
  textSize(12);
  let visibleNote = reviewNote || "Add a note (optional)";
  while (reviewNote && textWidth(visibleNote) > w - 76) visibleNote = visibleNote.slice(1);
  text(visibleNote, x + 38, y + 248);
  addTarget(x + 24, y + 218, w - 48, 52, () => {
    noteFocused = true;
    document.activeElement.blur();
    document.querySelector("canvas").focus();
  });
  button(selectedRating ? "Submit review" : "Choose a rating to continue", x + 24, y + 282, w - 48, 42, () => {
    if (!selectedRating) return;
    orderPlaced = true;
    cart = [];
    noteFocused = false;
    page = "home";
  }, { size: 13, fill: selectedRating ? SecondaryDark : "#A7B3B7" });
}

function drawFoodArt(cx, cy, kind, size) {
  // Draw a food art illustration based on the specified kind (0, 1, or 2) at the given center coordinates (cx, cy) with the specified size
  push();
  noStroke();
  if (kind === 0) {
    fill("#A8B980");
    ellipse(cx - size * 0.12, cy, size * 0.58, size * 0.72);
    fill("#D9A15D");
    ellipse(cx + size * 0.18, cy + size * 0.12, size * 0.44, size * 0.48);
    fill("#71875B");
    ellipse(cx - size * 0.20, cy - size * 0.12, size * 0.20, size * 0.34);
    fill("#CF7654");
    circle(cx + size * 0.18, cy - size * 0.16, size * 0.29);
  } else if (kind === 1) {
    fill("#D5B274");
    rect(cx - size * 0.38, cy - size * 0.22, size * 0.76, size * 0.54, size * 0.10);
    fill("#748C66");
    ellipse(cx - size * 0.08, cy - size * 0.20, size * 0.36, size * 0.32);
    fill("#F3DFB9");
    rect(cx - size * 0.3, cy + size * 0.05, size * 0.6, size * 0.1, size * 0.04);
    fill("#B06649");
    circle(cx + size * 0.22, cy - size * 0.17, size * 0.17);
  } else {
    fill("#D7A36F");
    ellipse(cx, cy + size * 0.04, size * 0.68, size * 0.48);
    fill("#F1D4AA");
    ellipse(cx, cy - size * 0.04, size * 0.5, size * 0.27);
    fill("#B06649");
    circle(cx - size * 0.13, cy - size * 0.07, size * 0.06);
    circle(cx + size * 0.13, cy - size * 0.07, size * 0.06);
  }
  pop();
}

function addToCart(item) {
  // Add an item to the cart. If the item already exists in the cart, increase its quantity by 1; otherwise, add it as a new entry with quantity 1.
  const existing = cart.find(entry => entry.id === item.id);
  if (existing) existing.quantity += 1;
  else cart.push({ ...item, quantity: 1 });
}

function changeQuantity(id, amount) {
  // Change the quantity of an item in the cart by the specified amount. If the resulting quantity is less than or equal to 0, remove the item from the cart.
  const item = cart.find(entry => entry.id === id);
  if (!item) return;
  item.quantity += amount;
  if (item.quantity <= 0) cart = cart.filter(entry => entry.id !== id);
}

function cartCount() {
  // Calculate the total number of items in the cart by summing the quantities of all entries
  return cart.reduce((total, item) => total + item.quantity, 0);
}

function cartTotal() {
  // Calculate the total price of items in the cart by summing the product of price and quantity for each entry
  return cart.reduce((total, item) => total + item.price * item.quantity, 0);
}

function placeOrder() {
  // Place the order by generating a confirmation number, resetting the selected rating and review note, and navigating to the confirmation page
  confirmationNumber = "CL-" + floor(random(1000, 9999));
  selectedRating = 0;
  reviewNote = "";
  noteFocused = false;
  page = "confirmation";
}

function mousePressed() {
  // Check if the mouse click is within any of the defined clickable targets and execute the corresponding action if so
  for (let i = clickTargets.length - 1; i >= 0; i--) {
    const target = clickTargets[i];
    if (mouseX >= target.x && mouseX <= target.x + target.w &&
        mouseY >= target.y && mouseY <= target.y + target.h) {
      target.action();
      return false;
    }
  }
  return false;
}

function keyTyped() {
  // Handle key input for the review note when the review page is active and the note input is focused. Limit the note length to 100 characters.
  if (page === "review" && noteFocused && reviewNote.length < 100 && key.length === 1) {
    reviewNote += key;
    return false;
  }
}

function keyPressed() {
  // Handle backspace key input for the review note when the review page is active and the note input is focused. Remove the last character from the note.
  if (page === "review" && noteFocused && keyCode === BACKSPACE) {
    reviewNote = reviewNote.slice(0, -1);
    return false;
  }
}
