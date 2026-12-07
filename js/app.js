function setView(view) {
  // Hide all sections that have class="view"
  document.querySelectorAll('.view').forEach(section => {
    section.classList.add('hidden');
  });

  // If view is "watchlist", show id="watchlist-view"
  document.querySelector(`#${view}-view`)?.classList.remove('hidden');

  document.querySelectorAll('[data-view]').forEach(button => {
    const active = button.dataset.view === view;

    button.classList.toggle('bg-[#e7f5f1]', active);
    button.classList.toggle('text-[#087e70]', active);
    button.classList.toggle('font-bold', active);
    button.classList.toggle('text-[#71828a]', !active);

  })
  if (view === 'watchlist') renderWatchlist();

}
document.querySelector('header').addEventListener("click", event => {
  const button = event.target.closest('[data-view]');

  if (button) setView(button.dataset.view);
});

//back button

document.querySelector('#back').addEventListener('click', () => {
  setView('market');
});






//api data fetch

const coinList = document.querySelector(`#coin-list`)
const statusMessage = document.querySelector('#status');

async function loadCoin() {
  coinList.innerHTML =
    '<div class="h-24 animate-pulse rounded-xl bg-slate-200"></div>'.repeat(6);

  try {
    const response = await fetch('https://api.coinpaprika.com/v1/tickers?quotes=USD')
    const data = await response.json()
    const topCoin = data

      .filter(coin => coin.rank)
      .sort((a, b) => a.rank - b.rank)
      .slice(0, 20);

    coinList.innerHTML = topCoin.map((coin) => {
      const quote = coin.quotes.USD;
      const change = quote.percent_change_24h || 0;
      const changeColor = change >= 0
        ? 'text-green-600'
        : 'text-red-600';

      return `
  <article class="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 border-b border-[#e4ebed] px-3 py-3 last:border-0 hover:bg-[#f8fbfa] dark:border-[#283740] md:grid-cols-[minmax(220px,1.6fr)_repeat(4,minmax(100px,1fr))] md:gap-4 md:px-5">

    <div class="mb-4 flex items-center gap-3 md:mb-0">
      <span class="text-sm text-gray-500">#${coin.rank}</span>

      <img
        class="h-10 w-10 rounded-full"
        src="https://static.coinpaprika.com/coin/${coin.id}/logo.png"
        alt="${coin.symbol} logo">

      <div class="min-w-0">
        <h3 class="truncate font-bold text-[#142a32] dark:text-white">
          ${coin.name}
        </h3>
        <p class="text-xs text-gray-500">${coin.symbol}</p>
      </div>
    </div>

    <div class="contents grid-cols-2">
      <p class="text-sm">
        <span class="block text-xs text-gray-500">Price</span>
        $${quote.price.toLocaleString('en-US')}
      </p>

      <p class="text-sm">
        <span class="block text-xs text-gray-500">24h change</span>
        <span class="${changeColor}">${change.toFixed(2)}%</span>
      </p>

      <p class="text-sm">
        <span class="block text-xs text-gray-500">Market cap</span>
        $${quote.market_cap.toLocaleString('en-US', {
        notation: 'compact',
        maximumFractionDigits: 2
      })}
      </p>

      <p class="text-sm">
        <span class="block text-xs text-gray-500">24h volume</span>
        $${quote.volume_24h.toLocaleString('en-US', {
        notation: 'compact',
        maximumFractionDigits: 2
      })}
      </p>
    </div>

  </article>
`;
    }).join('');
  } catch (error) {
    coinList.textContent =
      'Could not load coin data. Check your internet connection.';
  }


}
loadCoin()



// WATCHLIST: read saved cards
const watchList = document.querySelector('#watch-list');
const watchEmpty = document.querySelector('#watch-empty');
const watchCount = document.querySelector('#watch-count');

let savedCards = [];

try {
  savedCards = JSON.parse(
    localStorage.getItem('northstar-watchlist-cards') || '[]'
  );
} catch {
  savedCards = [];
}

// Show saved cards in the Watchlist view
function renderWatchlist() {
  watchList.replaceChildren();

  savedCards.forEach(savedCoin => {
    const template = document.createElement('template');
    template.innerHTML = savedCoin.html;

    if (template.content.firstElementChild) {
      watchList.append(template.content.firstElementChild);
    }
  });

  watchEmpty.classList.toggle('hidden', savedCards.length > 0);
  watchCount.textContent = savedCards.length;
}

// Add a star to each coin card
function addStarButtons() {
  coinList.querySelectorAll('article').forEach(card => {
    const title = card.querySelector('h3');
    const symbol = card.querySelector('p');

    if (!title || !symbol || card.querySelector('[data-watch-key]')) return;

    const name = title.textContent.trim();
    const coinSymbol = symbol.textContent.trim();
    const key = `${name}-${coinSymbol}`.toLowerCase();

    card.classList.add('relative', 'pr-14');

    const star = document.createElement('button');
    star.type = 'button';
    star.dataset.watchKey = key;
    star.setAttribute('aria-label', 'Add or remove from watchlist');
    star.className =
      'absolute right-3 top-1/2 -translate-y-1/2 grid h-8 w-8 place-items-center text-xl text-orange-500';
    star.textContent = savedCards.some(coin => coin.key === key) ? '★' : '☆';

    card.append(star);
  });
}

// Add stars when the API puts coin cards on the page
const cardObserver = new MutationObserver(addStarButtons);
cardObserver.observe(coinList, { childList: true });
addStarButtons();

// Save or remove a coin when its star is clicked
document.addEventListener('click', event => {
  const star = event.target.closest('[data-watch-key]');

  if (!star) return;

  const key = star.dataset.watchKey;
  const card = star.closest('article');
  const savedIndex = savedCards.findIndex(coin => coin.key === key);

  if (savedIndex >= 0) {
    savedCards.splice(savedIndex, 1);
  } else {
    star.textContent = '★';
    savedCards.push({
      key: key,
      html: card.outerHTML
    });
  }

  localStorage.setItem(
    'northstar-watchlist-cards',
    JSON.stringify(savedCards)
  );

  renderWatchlist();

  document.querySelectorAll('[data-watch-key]').forEach(button => {
    const isSaved = savedCards.some(
      coin => coin.key === button.dataset.watchKey
    );

    button.textContent = isSaved ? '★' : '☆';
  });
});

// Set the saved count when the page opens
renderWatchlist();