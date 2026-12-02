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
document.querySelector('header').addEventListener("click" , event=>{
    const button = event.target.closest('[data-view]');

  if (button) setView(button.dataset.view);
});

//back button

document.querySelector('#back').addEventListener('click', () => {
  setView('market');
});

