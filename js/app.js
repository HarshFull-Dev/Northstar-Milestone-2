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
  <article class="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 border-b px-3 py-3 last:border-0 hover:bg-[#f8fbfa] dark:border-[#283740] md:grid-cols-[minmax(220px,1.6fr)_repeat(4,minmax(100px,1fr))] md:gap-4 md:px-5 border border-[#e4ebed] bg-white rounded-2xl shadow-sm">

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



//watch-list section

const watchList = document.querySelector('#watch-list');
const watchEmpty = document.querySelector('#watch-empty');
const watchCount = document.querySelector('#watch-count');

// Saved coins exist only while this page is open
let savedCards = [];

// Show saved cards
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

// Add a star to each market card
function addStarButtons() {
  coinList.querySelectorAll('article').forEach(card => {
    const title = card.querySelector('h3');
    const symbol = card.querySelector('p');

    if (!title || !symbol || card.querySelector('[data-watch-key]')) return;

    const key =
      `${title.textContent.trim()}-${symbol.textContent.trim()}`.toLowerCase();

    card.classList.add('relative', 'pr-14');

    const star = document.createElement('button');
    star.type = 'button';
    star.dataset.watchKey = key;
    star.className =
      'absolute right-3 top-1/2 -translate-y-1/2 grid h-8 w-8 place-items-center text-xl text-orange-500';
    star.setAttribute('aria-label', 'Add or remove from watchlist');
    star.textContent = '☆';

    card.append(star);
  });
}

// Add stars when API cards appear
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

  document.querySelectorAll('[data-watch-key]').forEach(button => {
    const isSaved = savedCards.some(
      coin => coin.key === button.dataset.watchKey
    );

    button.textContent = isSaved ? '★' : '☆';
  });

  renderWatchlist();
});

// Set the count and empty message when the page opens
renderWatchlist();



// COIN DETAILS: format the numbers
function formatDetailMoney(value) {
  return '$' + Number(value || 0).toLocaleString('en-US', {
    maximumFractionDigits: Number(value) < 1 ? 6 : 2
  });
}

function formatDetailCompact(value) {
  return '$' + Number(value || 0).toLocaleString('en-US', {
    notation: 'compact',
    maximumFractionDigits: 2
  });
}

// Make one information box
function makeDetailStat(label, value, valueColor = '') {
  const box = document.createElement('div');
  box.className = 'rounded-xl bg-[#f4f7f7] p-4 dark:bg-[#0d141b]';

  const labelText = document.createElement('p');
  labelText.className = 'text-xs text-[#71828a]';
  labelText.textContent = label;

  const valueText = document.createElement('p');
  valueText.className =
    `mt-2 text-sm font-semibold text-[#142a32] dark:text-white ${valueColor}`;
  valueText.textContent = value;

  box.append(labelText, valueText);
  return box;
}

// Load and show the clicked coin's details
let detailRequestNumber = 0;

async function openCoinDetails(name, symbol) {
  const thisRequest = ++detailRequestNumber;
  const detailArea = document.querySelector('#detail');

  setView('detail');

  detailArea.innerHTML = `
    <div class="animate-pulse rounded-2xl border border-[#e4ebed] bg-white p-6 dark:border-[#283740] dark:bg-[#151f28]">
      Loading coin details…
    </div>
  `;

  try {
    // Find this coin's API ID
    const searchResponse = await fetch(
      `https://api.coinpaprika.com/v1/search/?q=${encodeURIComponent(name)}&c=currencies&limit=10`
    );

    if (!searchResponse.ok) {
      throw new Error('Could not search for this coin.');
    }

    const searchData = await searchResponse.json();

    const match = (searchData.currencies || []).find(coin =>
      coin.name.toLowerCase() === name.toLowerCase() &&
      coin.symbol.toLowerCase() === symbol.toLowerCase()
    );

    if (!match) {
      throw new Error('Coin details were not found.');
    }

    // Get the description and current market numbers
    const [coinResponse, tickerResponse] = await Promise.all([
      fetch(`https://api.coinpaprika.com/v1/coins/${match.id}`),
      fetch(`https://api.coinpaprika.com/v1/tickers/${match.id}?quotes=USD`)
    ]);

    if (!coinResponse.ok || !tickerResponse.ok) {
      throw new Error('Could not load this coin’s details.');
    }

    const [coin, ticker] = await Promise.all([
      coinResponse.json(),
      tickerResponse.json()
    ]);

    // Ignore the response if another coin was clicked afterward
    if (thisRequest !== detailRequestNumber) return;

    const quote = ticker.quotes.USD;
    const change = Number(quote.percent_change_24h || 0);

    // Build the detail card
    const card = document.createElement('article');
    card.className =
      'overflow-hidden rounded-2xl border border-[#e4ebed] bg-white shadow-sm dark:border-[#283740] dark:bg-[#151f28]';

    // Coin logo, name, symbol, and rank
    const heading = document.createElement('div');
    heading.className =
      'flex items-center gap-4 border-b border-[#e4ebed] p-5 dark:border-[#283740] sm:p-7';

    const logo = document.createElement('img');
    logo.className =
      'h-14 w-14 rounded-full border border-[#e4ebed] object-contain p-1';
    logo.src =
      coin.logo || `https://static.coinpaprika.com/coin/${match.id}/logo.png`;
    logo.alt = `${symbol} logo`;

    logo.addEventListener('error', () => {
      const fallback = document.createElement('span');
      fallback.className =
        'grid h-14 w-14 place-items-center rounded-full bg-[#e7f5f1] font-bold text-[#087e70]';
      fallback.textContent = symbol.slice(0, 3).toUpperCase();
      logo.replaceWith(fallback);
    }, { once: true });

    const titleBox = document.createElement('div');

    const title = document.createElement('h2');
    title.className = 'text-2xl font-bold text-[#142a32] dark:text-white';
    title.textContent = coin.name;

    const symbolText = document.createElement('p');
    symbolText.className = 'mt-1 text-sm text-[#71828a]';
    symbolText.textContent =
      `${symbol.toUpperCase()} · Rank #${ticker.rank || '—'}`;

    titleBox.append(title, symbolText);
    heading.append(logo, titleBox);

    // Price and other coin information
    const stats = document.createElement('div');
    stats.className = 'grid grid-cols-2 gap-3 p-5 sm:grid-cols-3 sm:p-7';

    stats.append(
      makeDetailStat('Price', formatDetailMoney(quote.price)),
      makeDetailStat(
        '24h change',
        `${change.toFixed(2)}%`,
        change >= 0 ? 'text-green-600' : 'text-red-600'
      ),
      makeDetailStat('Market cap', formatDetailCompact(quote.market_cap)),
      makeDetailStat('24h volume', formatDetailCompact(quote.volume_24h)),
      makeDetailStat(
        'Circulating supply',
        `${Number(ticker.circulating_supply || 0).toLocaleString('en-US')} ${symbol.toUpperCase()}`
      ),
      makeDetailStat('Rank', `#${ticker.rank || '—'}`)
    );



    // Coin description
    const about = document.createElement('div');
    about.className =
      'border-t border-[#e4ebed] p-5 dark:border-[#283740] sm:p-7';

    const aboutTitle = document.createElement('h3');
    aboutTitle.className = 'mb-2 font-bold text-[#142a32] dark:text-white';
    aboutTitle.textContent = `About ${coin.name}`;

    const description = document.createElement('p');
    description.className = 'text-sm leading-6 text-[#71828a]';
    description.textContent =
      coin.description || 'No description is available.';

    about.append(aboutTitle, description);
    card.append(heading, stats, about);
    detailArea.replaceChildren(card);
  } catch (error) {
    if (thisRequest === detailRequestNumber) {
      detailArea.textContent = `Could not load coin details. ${error.message}`;
      console.error(error);
    }
  }
}

// Make coin names clickable in Market and Watchlist
function styleCoinNames() {
  document
    .querySelectorAll('#coin-list h3, #watch-list h3')
    .forEach(title => {
      title.classList.add('cursor-pointer', 'hover:text-[#087e70]');
      title.dataset.detailName = title.textContent.trim();
      title.dataset.detailSymbol =
        title.closest('article')?.querySelector('p')?.textContent.trim() || '';
      title.tabIndex = 0;
    });
}

// Apply the clickable style to cards when they appear
const detailTitleObserver = new MutationObserver(styleCoinNames);

detailTitleObserver.observe(coinList, { childList: true });
detailTitleObserver.observe(
  document.querySelector('#watch-list'),
  { childList: true }
);

styleCoinNames();

// Open details when a coin name is clicked
document.addEventListener('click', event => {
  const title = event.target.closest('[data-detail-name]');

  if (title) {
    openCoinDetails(
      title.dataset.detailName,
      title.dataset.detailSymbol
    );
  }
});

// Also open details when the focused coin name is pressed
document.addEventListener('keydown', event => {
  const title = event.target.closest('[data-detail-name]');

  if (title && (event.key === 'Enter' || event.key === ' ')) {
    event.preventDefault();

    openCoinDetails(
      title.dataset.detailName,
      title.dataset.detailSymbol
    );
  }
});








// SEARCH: find the search HTML elements
const searchInput = document.querySelector('#search');
const searchResults = document.querySelector('#search-results');

let searchTimer;
let searchNumber = 0;

searchResults.classList.add('hidden');

// Ask the API for coins matching the search
async function searchCoins(query, thisSearch) {
  try {
    const response = await fetch(
      `https://api.coinpaprika.com/v1/search/?q=${encodeURIComponent(query)}&c=currencies&limit=8`
    );

    if (!response.ok) {
      throw new Error('The search request failed.');
    }

    const data = await response.json();

    // Ignore results from an older search
    if (thisSearch !== searchNumber) return;

    searchResults.replaceChildren();

    const coins = data.currencies || [];

    if (coins.length === 0) {
      searchResults.textContent = 'No coins found.';
      return;
    }

    coins.forEach(coin => {
      const result = document.createElement('button');
      result.type = 'button';
      result.className =
        'rounded-xl border border-[#e4ebed] bg-white p-4 text-left text-sm hover:border-[#087e70] dark:border-[#283740] dark:bg-[#151f28]';

      // The detail code uses these to open this coin
      result.dataset.detailName = coin.name;
      result.dataset.detailSymbol = coin.symbol;
      result.textContent = `${coin.name} (${coin.symbol})`;

      searchResults.append(result);
    });

    statusMessage.textContent = 'Search results';
  } catch (error) {
    if (thisSearch === searchNumber) {
      searchResults.textContent = 'Search failed. Please try again.';
      console.error(error);
    }
  }
}

// Search when the user types
searchInput.addEventListener('input', () => {
  clearTimeout(searchTimer);

  const query = searchInput.value.trim();
  const thisSearch = ++searchNumber;

  if (!query) {
    searchResults.replaceChildren();
    searchResults.classList.add('hidden');
    coinList.classList.remove('hidden');
    statusMessage.textContent = '';
    return;
  }

  coinList.classList.add('hidden');
  searchResults.classList.remove('hidden');
  statusMessage.textContent = 'Searching…';

  searchResults.innerHTML =
    '<div class="h-12 animate-pulse rounded-xl bg-slate-200"></div>'.repeat(3);

  searchTimer = setTimeout(() => {
    searchCoins(query, thisSearch);
  }, 350);
});





// SORTING: find the two dropdowns
const sortSelect = document.querySelector('#sort');
const directionSelect = document.querySelector('#direction');

// Read a number from a coin card
function getSortValue(card, field) {
  const metricCells = card.querySelectorAll('.grid-cols-2 > p');

  const cellNumber = {
    current_price: 0,
    change_24h: 1,
    market_cap: 2
  }[field];

  let text = metricCells[cellNumber]?.textContent || '0';

  text = text
    .replace(/Price|24h change|Market cap|24h volume/gi, '')
    .replace(/[$,%\s,]/g, '');

  const match = text.match(/(-?\d+(?:\.\d+)?)([KMBT])?/i);

  if (!match) return 0;

  const multipliers = {
    K: 1_000,
    M: 1_000_000,
    B: 1_000_000_000,
    T: 1_000_000_000_000
  };

  const number = Number(match[1]);
  const multiplier = multipliers[(match[2] || '').toUpperCase()] || 1;

  return number * multiplier;
}

// Put the cards in the selected order
function sortMarketCards() {
  const cards = [...coinList.querySelectorAll('article')];
  const field = sortSelect.value;
  const direction = directionSelect.value === 'asc' ? 1 : -1;

  cards.sort((cardA, cardB) => {
    return (
      getSortValue(cardA, field) - getSortValue(cardB, field)
    ) * direction;
  });

  coinList.replaceChildren(...cards);
}

// Re-sort when either dropdown changes
sortSelect.addEventListener('change', sortMarketCards);
directionSelect.addEventListener('change', sortMarketCards);









// REFRESH: find the refresh button
const refreshButton = document.querySelector('#refresh');

// Load coin prices again when clicked
refreshButton.addEventListener('click', async () => {
  refreshButton.disabled = true;
  refreshButton.textContent = 'Refreshing…';

  await loadCoin();

  refreshButton.disabled = false;
  refreshButton.textContent = '↻ Refresh prices';
});



// DARK MODE: find the theme button
const themeToggle = document.querySelector('#theme-toggle');

// Give the page its light and dark background colors
document.body.classList.add(
  'bg-[#f4f7f7]',
  'text-[#142a32]',
  'transition-colors',
  'dark:bg-[#0d141b]',
  'dark:text-[#ecf5f5]'
);

// Switch themes when the button is clicked
themeToggle.addEventListener('click', () => {
  document.documentElement.classList.toggle('dark');
});