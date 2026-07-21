(() => {
  const menuData = window.DAGAN_MENU || [];
  const navigation = document.querySelector('#category-navigation');
  const sectionsContainer = document.querySelector('#menu-sections');
  const searchInput = document.querySelector('#menu-search');
  const noResults = document.querySelector('#no-results');
  let activeCategory = menuData[0]?.id;

  const escapeHtml = (value = '') =>
    String(value)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#039;');

  const normalize = (value = '') =>
    String(value)
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();

  function renderNavigation() {
    if (!navigation) return;

    navigation.innerHTML = menuData
      .map(
        (category) => `
          <button
            type="button"
            role="tab"
            aria-selected="${category.id === activeCategory}"
            aria-controls="menu-${escapeHtml(category.id)}"
            data-category="${escapeHtml(category.id)}"
            class="shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
              category.id === activeCategory
                ? 'border-dagan-600 bg-dagan-600 text-white shadow-lg shadow-dagan-600/20'
                : 'border-zinc-200 bg-white text-zinc-700 hover:border-dagan-200 hover:text-dagan-600'
            }"
          >
            ${escapeHtml(category.label)}
          </button>
        `,
      )
      .join('');
  }

  function renderSections() {
    if (!sectionsContainer) return;

    sectionsContainer.innerHTML = menuData
      .map((category) => {
        const items = category.items
          .map((item) => {
            const searchable = normalize(`${category.label} ${category.title} ${item.name} ${item.description || ''} ${item.price}`);

            return `
              <article
                class="menu-item rounded-2xl border border-zinc-200/60 bg-white p-5 transition-all hover:-translate-y-0.5 hover:border-dagan-200/80 hover:shadow-sm"
                data-search="${escapeHtml(searchable)}"
              >
                <div class="flex items-start justify-between gap-5">
                  <div>
                    <h3 class="font-semibold leading-snug tracking-tight text-zinc-900">${escapeHtml(item.name)}</h3>
                    ${
                      item.description
                        ? `<p class="mt-1.5 text-sm leading-relaxed text-zinc-500">${escapeHtml(item.description)}</p>`
                        : ''
                    }
                  </div>
                  <p class="shrink-0 text-right text-sm font-semibold text-dagan-600">${escapeHtml(item.price)}</p>
                </div>
              </article>
            `;
          })
          .join('');

        return `
          <section
            id="menu-${escapeHtml(category.id)}"
            role="tabpanel"
            data-category-panel="${escapeHtml(category.id)}"
            class="menu-category rounded-3xl border border-zinc-200/60 bg-white/45 p-5 sm:p-8 ${category.id === activeCategory ? '' : 'hidden'}"
          >
            <div class="mb-6 sm:mb-8">
              <p class="text-xs font-semibold uppercase tracking-[0.2em] text-dagan-600">${escapeHtml(category.eyebrow)}</p>
              <h2 class="mt-2 text-3xl font-medium tracking-tighter sm:text-4xl">${escapeHtml(category.title)}</h2>
              ${
                category.note
                  ? `<p class="mt-3 max-w-3xl text-sm leading-relaxed text-zinc-500">${escapeHtml(category.note)}</p>`
                  : ''
              }
            </div>
            <div class="menu-item-grid grid gap-3 md:grid-cols-2">${items}</div>
          </section>
        `;
      })
      .join('');
  }

  function filterMenu() {
    const query = normalize(searchInput?.value);
    let totalVisible = 0;

    document.querySelectorAll('.menu-category').forEach((category) => {
      const isActive = category.dataset.categoryPanel === activeCategory;
      let categoryVisible = 0;

      category.querySelectorAll('.menu-item').forEach((item) => {
        const matches = isActive && (!query || item.dataset.search.includes(query));
        item.classList.toggle('hidden', !matches);
        if (matches) categoryVisible += 1;
      });

      category.classList.toggle('hidden', !isActive);
      totalVisible += categoryVisible;
    });

    noResults?.classList.toggle('hidden', totalVisible > 0);
  }

  function selectCategory(categoryId) {
    activeCategory = categoryId;
    renderNavigation();
    filterMenu();
  }

  renderNavigation();
  renderSections();
  navigation?.addEventListener('click', (event) => {
    const button = event.target.closest('[data-category]');
    if (button) selectCategory(button.dataset.category);
  });
  searchInput?.addEventListener('input', filterMenu);
})();
