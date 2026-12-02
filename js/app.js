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

async function loadCoin() {
    coinList.innerHTML =
        '<div class="h-24 animate-pulse rounded-xl bg-slate-200"></div>'.repeat(6);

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
        <article class="rounded-xl border border-[#e4ebed] bg-white p-4 shadow-sm dark:border-[#283740] dark:bg-[#151f28]">
          <div class="mb-4 flex items-center gap-3">
            <span class="text-sm text-gray-500">#${coin.rank}</span>

            <img
              class="h-10 w-10 rounded-full"
              src="https://static.coinpaprika.com/coin/${coin.id}/logo.png"
              alt="${coin.symbol} logo">

            <div>
              <h3 class="font-bold text-[#142a32] dark:text-white">
                ${coin.name}
              </h3>
              <p class="text-xs text-gray-500">${coin.symbol}</p>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-2">
            <p class="rounded-lg bg-gray-100 p-3 dark:bg-gray-800">
              <span class="block text-xs text-gray-500">Price</span>
              $${quote.price.toLocaleString('en-US')}
            </p>

            <p class="rounded-lg bg-gray-100 p-3 dark:bg-gray-800">
              <span class="block text-xs text-gray-500">24h change</span>
              <span class="${changeColor}">${change.toFixed(2)}%</span>
            </p>

            <p class="rounded-lg bg-gray-100 p-3 dark:bg-gray-800">
              <span class="block text-xs text-gray-500">Market cap</span>
              $${quote.market_cap.toLocaleString('en-US', {
            notation: 'compact',
            maximumFractionDigits: 2
        })}
            </p>

            <p class="rounded-lg bg-gray-100 p-3 dark:bg-gray-800">
              <span class="block text-xs text-gray-500">24h volume</span>
              $${quote.volume_24h.toLocaleString('en-US', {
            notation: 'compact',
            maximumFractionDigits: 2
        })}
            </p>
          </div>
        </article>
      `;
    })
    
}
loadCoin()