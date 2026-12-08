window.renderModCards = function (items) {
  const container = document.getElementById('mods-container');
  if (!container) return;

  const fragment = document.createDocumentFragment();

  items.forEach(item => {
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
    bannerLink.appendChild(img);

    const title = document.createElement('h3');
    title.textContent = item.title;

    const desc = document.createElement('p');
    desc.textContent = item.description;

    const links = document.createElement('div');
    links.className = 'mod-links';

    const cf = document.createElement('a');
    cf.href = item.curseforge;
    if (!item.curseforge.startsWith('/')) {
      cf.target = '_blank';
      cf.rel = 'noopener noreferrer';
    }
    cf.className = 'mod-link-bttn';
    cf.textContent = 'CurseForge';

    const mr = document.createElement('a');
    mr.href = item.modrinth;
    if (!item.modrinth.startsWith('/')) {
      mr.target = '_blank';
      mr.rel = 'noopener noreferrer';
    }
    mr.className = 'mod-link-bttn';
    mr.textContent = 'Modrinth';

    links.append(cf, mr);
    card.append(bannerLink, title, desc, links);
    fragment.appendChild(card);
  });

  container.appendChild(fragment);
};
