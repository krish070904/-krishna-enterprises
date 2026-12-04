/**
 * Krishna Enterprises — Interactive Product Catalog
 * Reads window.PRODUCTS_DATA from js/products-data.js
 */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    const products = Array.isArray(window.PRODUCTS_DATA) ? window.PRODUCTS_DATA : [];

    const gridEl = document.getElementById('catalogGrid');
    const categoriesEl = document.getElementById('catalogCategories');
    const searchInput = document.getElementById('searchInput');
    const clearSearchBtn = document.getElementById('clearSearchBtn');
    const resultsMetaEl = document.getElementById('catalogResultsMeta');
    const emptyStateEl = document.getElementById('catalogEmpty');
    const resetFiltersBtn = document.getElementById('resetFiltersBtn');
    const loadMoreWrap = document.getElementById('catalogLoadMoreWrap');
    const loadMoreBtn = document.getElementById('catalogLoadMoreBtn');
    const totalCountEl = document.getElementById('heroTotalProducts');
    const totalCatsEl = document.getElementById('heroTotalCategories');

    // Lightbox elements
    const lightbox = document.getElementById('catalogLightbox');
    const lbTitle = document.getElementById('lightboxTitle');
    const lbCat = document.getElementById('lightboxCategory');
    const lbImg = document.getElementById('lightboxImg');
    const lbCounter = document.getElementById('lightboxCounter');
    const lbThumbs = document.getElementById('lightboxThumbs');
    const lbDesc = document.getElementById('lightboxDesc');
    const lbClose = document.getElementById('lightboxClose');
    const lbPrev = document.getElementById('lightboxPrev');
    const lbNext = document.getElementById('lightboxNext');

    let activeCategory = 'All';
    let searchQuery = '';
    let activeProduct = null;
    let activeImageIndex = 0;
    const PAGE_SIZE = 24;
    let visibleCount = PAGE_SIZE;

    // Build category counts
    const categoryCounts = new Map();
    products.forEach((p) => {
      const cat = p.category || 'Precision Components';
      categoryCounts.set(cat, (categoryCounts.get(cat) || 0) + 1);
    });

    const sortedCategories = Array.from(categoryCounts.entries())
      .sort((a, b) => b[1] - a[1]);

    if (totalCountEl) totalCountEl.textContent = products.length;
    if (totalCatsEl) totalCatsEl.textContent = sortedCategories.length;

    function renderCategoryChips() {
      if (!categoriesEl) return;
      categoriesEl.innerHTML = '';

      const allChip = createChip('All', products.length);
      categoriesEl.appendChild(allChip);

      sortedCategories.forEach(([cat, count]) => {
        categoriesEl.appendChild(createChip(cat, count));
      });
    }

    function createChip(label, count) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'category-chip' + (activeCategory === label ? ' active' : '');
      btn.innerHTML = `<span>${escapeHtml(label)}</span><span class="category-chip__count">${count}</span>`;
      btn.addEventListener('click', () => {
        activeCategory = label;
        visibleCount = PAGE_SIZE;
        renderCategoryChips();
        renderProducts();
      });
      return btn;
    }

    function getFilteredProducts() {
      const q = searchQuery.trim().toLowerCase();
      return products.filter((p) => {
        const matchesCat = activeCategory === 'All' || p.category === activeCategory;
        if (!matchesCat) return false;
        if (!q) return true;
        const haystack = `${p.title} ${p.category} ${p.description || ''} ${p.id || ''}`.toLowerCase();
        return haystack.includes(q);
      });
    }

    function renderProducts() {
      if (!gridEl) return;
      const filtered = getFilteredProducts();

      if (resultsMetaEl) {
        const catLabel = activeCategory === 'All' ? 'all categories' : activeCategory;
        resultsMetaEl.textContent = `Showing ${filtered.length} of ${products.length} products in ${catLabel}`;
      }

      gridEl.innerHTML = '';

      if (filtered.length === 0) {
        if (emptyStateEl) emptyStateEl.classList.add('visible');
        if (loadMoreWrap) loadMoreWrap.style.display = 'none';
        return;
      }

      if (emptyStateEl) emptyStateEl.classList.remove('visible');

      const slice = filtered.slice(0, visibleCount);
      const fragment = document.createDocumentFragment();
      slice.forEach((product) => {
        const card = document.createElement('article');
        card.className = 'product-card';
        const coverImg = (product.images && product.images[0]) || '';
        const photoCount = (product.images && product.images.length) || 0;

        card.innerHTML = `
          <div class="product-card__media">
            <img class="product-card__img" src="${escapeAttr(coverImg)}" alt="${escapeAttr(product.title)}" loading="lazy" decoding="async">
            <span class="product-card__badge">${escapeHtml(product.category)}</span>
            <span class="product-card__photos"><i class="fas fa-images"></i> ${photoCount}</span>
          </div>
          <div class="product-card__body">
            <span style="font-size:0.72rem;font-weight:600;letter-spacing:0.8px;color:#64748b;text-transform:uppercase;margin-bottom:0.25rem;">Code: ${escapeHtml((product.id || '').toUpperCase())}</span>
            <h3 class="product-card__title">${escapeHtml(product.title)}</h3>
            <p class="product-card__desc">${escapeHtml(product.description || '')}</p>
            <div class="product-card__footer">
              <span class="product-card__view">View Gallery <i class="fas fa-arrow-right"></i></span>
              <a class="product-card__inquire" href="index.html#contact" onclick="event.stopPropagation();">Inquire</a>
            </div>
          </div>
        `;

        card.addEventListener('click', () => openLightbox(product, 0));
        fragment.appendChild(card);
      });

      gridEl.appendChild(fragment);

      if (loadMoreWrap && loadMoreBtn) {
        const remaining = filtered.length - slice.length;
        if (remaining > 0) {
          loadMoreWrap.style.display = 'block';
          loadMoreBtn.textContent = `Load More Products (${remaining} remaining)`;
        } else {
          loadMoreWrap.style.display = 'none';
        }
      }
    }

    // Lightbox controls
    function openLightbox(product, index) {
      activeProduct = product;
      activeImageIndex = index || 0;
      updateLightbox();
      lightbox.classList.add('open');
      document.body.style.overflow = 'hidden';
    }

    function closeLightbox() {
      lightbox.classList.remove('open');
      document.body.style.overflow = '';
    }

    function updateLightbox() {
      if (!activeProduct || !activeProduct.images || !activeProduct.images.length) return;
      const imgs = activeProduct.images;
      const total = imgs.length;
      if (activeImageIndex < 0) activeImageIndex = total - 1;
      if (activeImageIndex >= total) activeImageIndex = 0;

      lbTitle.textContent = activeProduct.title;
      lbCat.textContent = activeProduct.category;
      lbImg.src = imgs[activeImageIndex];
      lbImg.alt = `${activeProduct.title} - Photo ${activeImageIndex + 1}`;
      lbCounter.textContent = `${activeImageIndex + 1} / ${total}`;
      lbDesc.textContent = activeProduct.description || 'Manufactured by Krishna Enterprises.';

      lbPrev.style.display = total > 1 ? 'inline-flex' : 'none';
      lbNext.style.display = total > 1 ? 'inline-flex' : 'none';

      lbThumbs.innerHTML = '';
      imgs.forEach((src, idx) => {
        const thumb = document.createElement('img');
        thumb.className = 'catalog-lightbox__thumb' + (idx === activeImageIndex ? ' active' : '');
        thumb.src = src;
        thumb.alt = `Thumbnail ${idx + 1}`;
        thumb.loading = 'lazy';
        thumb.addEventListener('click', () => {
          activeImageIndex = idx;
          updateLightbox();
        });
        lbThumbs.appendChild(thumb);
      });
    }

    if (lbClose) lbClose.addEventListener('click', closeLightbox);
    if (lbPrev) lbPrev.addEventListener('click', () => { activeImageIndex -= 1; updateLightbox(); });
    if (lbNext) lbNext.addEventListener('click', () => { activeImageIndex += 1; updateLightbox(); });

    if (lightbox) {
      lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) closeLightbox();
      });
    }

    document.addEventListener('keydown', (e) => {
      if (!lightbox || !lightbox.classList.contains('open')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') { activeImageIndex -= 1; updateLightbox(); }
      if (e.key === 'ArrowRight') { activeImageIndex += 1; updateLightbox(); }
    });

    // Search input
    if (searchInput) {
      searchInput.addEventListener('input', () => {
        searchQuery = searchInput.value;
        visibleCount = PAGE_SIZE;
        if (clearSearchBtn) {
          clearSearchBtn.classList.toggle('visible', searchQuery.length > 0);
        }
        renderProducts();
      });
    }

    if (loadMoreBtn) {
      loadMoreBtn.addEventListener('click', () => {
        visibleCount += PAGE_SIZE;
        renderProducts();
      });
    }

    if (clearSearchBtn) {
      clearSearchBtn.addEventListener('click', () => {
        searchInput.value = '';
        searchQuery = '';
        clearSearchBtn.classList.remove('visible');
        renderProducts();
        searchInput.focus();
      });
    }

    if (resetFiltersBtn) {
      resetFiltersBtn.addEventListener('click', () => {
        activeCategory = 'All';
        searchQuery = '';
        visibleCount = PAGE_SIZE;
        if (searchInput) searchInput.value = '';
        if (clearSearchBtn) clearSearchBtn.classList.remove('visible');
        renderCategoryChips();
        renderProducts();
      });
    }

    function escapeHtml(str) {
      return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    function escapeAttr(str) {
      return escapeHtml(str).replace(/'/g, '&#39;');
    }

    renderCategoryChips();
    renderProducts();
  });
})();
