// ── Game State ──────────────────────────────────────────────
const state = {
  money: 5.00,       // start with a little cash
  stock: 10,         // starting snacks
  sold: 0,
  sellPrice: 0.50,
  buyPricePerSnack: 0.25,
  upgrades: {
    betterSnacks:  { name: "🍫 Better Snacks",    desc: "Sell price +$0.25",  cost: 10,  purchased: false },
    bulkBuyer:     { name: "🚚 Bulk Buyer",        desc: "Buy price -$0.05",   cost: 15,  purchased: false },
    streetCred:    { name: "😎 Street Cred",       desc: "Sell price +$0.50",  cost: 30,  purchased: false },
    lunchCartPro:  { name: "🛒 Lunch Cart Pro",    desc: "Sell price +$1.00",  cost: 75,  purchased: false },
    wholesaleDeal: { name: "🏭 Wholesale Deal",    desc: "Buy price -$0.08",   cost: 60,  purchased: false },
    blackMarket:   { name: "🕵️ Black Market Hook", desc: "Sell price +$2.00",  cost: 200, purchased: false },
  }
};

// ── DOM Refs ─────────────────────────────────────────────────
const moneyEl      = document.getElementById('money');
const stockEl      = document.getElementById('stock');
const soldEl       = document.getElementById('sold');
const sellPriceEl  = document.getElementById('sell-price');
const buyPriceEl   = document.getElementById('buy-price');
const sellBtn      = document.getElementById('sell-btn');
const sell10Btn    = document.getElementById('sell-10-btn');
const buyBtn       = document.getElementById('buy-btn');
const buy50Btn     = document.getElementById('buy-50-btn');
const sellFeedback = document.getElementById('sell-feedback');
const restockFeedback = document.getElementById('restock-feedback');
const upgradesList = document.getElementById('upgrades-list');
const logEl        = document.getElementById('log');

// ── Core Functions ───────────────────────────────────────────
function sell(amount) {
  const qty = Math.min(amount, state.stock);
  if (qty <= 0) {
    showFeedback(sellFeedback, "❌ No stock! Buy more snacks.", "red");
    return;
  }
  const earned = qty * state.sellPrice;
  state.money += earned;
  state.stock -= qty;
  state.sold  += qty;
  addLog(`Sold ${qty} snack${qty > 1 ? 's' : ''} for $${earned.toFixed(2)}`);
  showFeedback(sellFeedback, `+$${earned.toFixed(2)} 💸`);
  updateUI();
}

function buyStock(qty) {
  const cost = qty * state.buyPricePerSnack;
  if (state.money < cost) {
    showFeedback(restockFeedback, `❌ Need $${cost.toFixed(2)}, you have $${state.money.toFixed(2)}`, "red");
    return;
  }
  state.money -= cost;
  state.stock += qty;
  addLog(`Restocked ${qty} snacks for $${cost.toFixed(2)}`);
  showFeedback(restockFeedback, `+${qty} snacks added! 📦`);
  updateUI();
}

function buyUpgrade(key) {
  const upgrade = state.upgrades[key];
  if (upgrade.purchased || state.money < upgrade.cost) return;

  state.money -= upgrade.cost;
  upgrade.purchased = true;

  // Apply effect
  switch (key) {
    case 'betterSnacks':  state.sellPrice += 0.25; break;
    case 'bulkBuyer':     state.buyPricePerSnack = Math.max(0.05, state.buyPricePerSnack - 0.05); break;
    case 'streetCred':    state.sellPrice += 0.50; break;
    case 'lunchCartPro':  state.sellPrice += 1.00; break;
    case 'wholesaleDeal': state.buyPricePerSnack = Math.max(0.05, state.buyPricePerSnack - 0.08); break;
    case 'blackMarket':   state.sellPrice += 2.00; break;
  }

  addLog(`Purchased upgrade: ${upgrade.name}`);
  updateUI();
  renderUpgrades();
}

// ── UI Helpers ───────────────────────────────────────────────
function updateUI() {
  moneyEl.textContent    = state.money.toFixed(2);
  stockEl.textContent    = state.stock;
  soldEl.textContent     = state.sold;
  sellPriceEl.textContent = state.sellPrice.toFixed(2);
  buyPriceEl.textContent  = state.buyPricePerSnack.toFixed(2);

  // Update buy button labels dynamically
  buyBtn.textContent   = `Buy 10 Snacks ($${(10  * state.buyPricePerSnack).toFixed(2)})`;
  buy50Btn.textContent = `Buy 50 Snacks ($${(50  * state.buyPricePerSnack).toFixed(2)})`;

  sellBtn.disabled    = state.stock === 0;
  sell10Btn.disabled  = state.stock === 0;
}

function renderUpgrades() {
  upgradesList.innerHTML = '';
  for (const [key, upgrade] of Object.entries(state.upgrades)) {
    const div = document.createElement('div');
    div.className = 'upgrade-item';

    if (upgrade.purchased) {
      div.innerHTML = `
        <strong>${upgrade.name}</strong>
        <p>${upgrade.desc}</p>
        <span class="purchased">✅ Purchased</span>
      `;
    } else {
      div.innerHTML = `
        <strong>${upgrade.name}</strong>
        <p>${upgrade.desc}</p>
        <button class="btn btn-yellow upgrade-btn" data-key="${key}">
          Buy — $${upgrade.cost.toFixed(2)}
        </button>
      `;
    }
    upgradesList.appendChild(div);
  }

  // Attach listeners
  document.querySelectorAll('.upgrade-btn').forEach(btn => {
    btn.addEventListener('click', () => buyUpgrade(btn.dataset.key));
  });
}

function showFeedback(el, msg, color = '#2ecc71') {
  el.textContent = msg;
  el.style.color = color;
  clearTimeout(el._timer);
  el._timer = setTimeout(() => { el.textContent = ''; }, 2000);
}

function addLog(msg) {
  const p = document.createElement('p');
  const time = new Date().toLocaleTimeString();
  p.innerHTML = `<span>${time}</span>${msg}`;
  logEl.prepend(p);
  // Keep log from getting huge
  if (logEl.children.length > 50) {
    logEl.removeChild(logEl.lastChild);
  }
}

// ── Event Listeners ──────────────────────────────────────────
sellBtn.addEventListener('click',   () => sell(1));
sell10Btn.addEventListener('click', () => sell(10));
buyBtn.addEventListener('click',    () => buyStock(10));
buy50Btn.addEventListener('click',  () => buyStock(50));

// ── Init ─────────────────────────────────────────────────────
updateUI();
renderUpgrades();
addLog("🎮 Welcome to Lunch Money Simulator! Start selling snacks.");
