(() => {

  // SEARCH UTILITIES

  function normalizeSearchText(value) {
    return String(value ?? '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
  }

  function getSearchableText(item) {
    const extraTerms = [
      ...(Array.isArray(item.tags) ? item.tags : []),
      ...(Array.isArray(item.keywords) ? item.keywords : [])
    ];

    return normalizeSearchText([
      item.title,
      item.description,
      ...extraTerms
    ].join(' '));
  }


  // CARD CREATION

  function createPlatformLink(url, label) {
    if (typeof url !== 'string' || !url.trim()) {
      return null;
    }

    const link = document.createElement('a');

    link.href = url;
    link.className = 'mod-link-bttn';
    link.textContent = label;

    if (!url.startsWith('/')) {
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    }

    return link;
  }

  function createModCard(item) {
    const card = document.createElement('div');
    card.className = 'mod-card';

    const bannerLink = document.createElement('a');
    bannerLink.href = item.link;
    bannerLink.className = 'mod-card-banner';

    const img = document.createElement('img');
    img.src = item.img;
    img.alt = item.title;
    img.className = 'mod-img';
    img.loading = 'lazy';
    img.decoding = 'async';

    bannerLink.appendChild(img);

    const title = document.createElement('h3');
    title.textContent = item.title;

    const description = document.createElement('p');
    description.textContent = item.description || '';

    const links = document.createElement('div');
    links.className = 'mod-links';

    const curseforge = createPlatformLink(item.curseforge, 'CurseForge');
    const modrinth = createPlatformLink(item.modrinth, 'Modrinth');

    if (curseforge) links.appendChild(curseforge);
    if (modrinth) links.appendChild(modrinth);

    card.append(bannerLink, title, description);

    if (links.children.length) {
      card.appendChild(links);
    }

    return card;
  }


  // SEARCH STATUS

  function updateSearchStatus(status, query, resultCount, totalCount) {
    if (!status) return;

    if (!query) {
      status.textContent = `${totalCount} items`;
      return;
    }

    if (resultCount === 0) {
      status.textContent = `No results found for "${query}"`;
      return;
    }

    status.textContent = `${resultCount} ${resultCount === 1 ? 'result' : 'results'} found`;
  }


  // MAIN CARD RENDERER

  window.renderModCards = function (items) {
    const container = document.getElementById('mods-container');

    if (!container) return;

    if (!Array.isArray(items)) {
      console.error('renderModCards expected an array.');
      return;
    }

    const searchInput = document.getElementById('catalog-search');
    const searchStatus = document.getElementById('catalog-search-status');

    const searchableItems = items.map(item => ({
      item,
      searchText: getSearchableText(item)
    }));


    // RENDER FILTERED RESULTS
    function render() {
      const rawQuery = searchInput?.value ?? '';
      const query = normalizeSearchText(rawQuery);

      const terms = query ? query.split(/\s+/).filter(Boolean) : [];

      const filteredItems = terms.length
        ? searchableItems
            .filter(({ searchText }) => terms.every(term => searchText.includes(term)))
            .map(({ item }) => item)
        : items;

      const fragment = document.createDocumentFragment();

      filteredItems.forEach(item => {
        fragment.appendChild(createModCard(item));
      });

      container.replaceChildren(fragment);

      updateSearchStatus(
        searchStatus,
        rawQuery.trim(),
        filteredItems.length,
        items.length
      );
    }


    // EVENT LISTENERS

    if (searchInput) {
      searchInput.addEventListener('input', render);
    }

    render();
  };
})();
