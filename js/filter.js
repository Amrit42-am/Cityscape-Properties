// Simple Property Filter for Buy, Rent, and Sold Pages

document.addEventListener('DOMContentLoaded', function() {
    // Get page elements
    const locationFilter = document.getElementById('location-filter');
    const propertyTypeFilter = document.getElementById('property-type-filter');
    const minPriceFilter = document.getElementById('min-price-filter');
    const maxPriceFilter = document.getElementById('max-price-filter');
    const timePeriodFilter = document.getElementById('time-period-filter');
    const applyFiltersBtn = document.getElementById('apply-filters-btn');
    const sortSelect = document.getElementById('sort-select');
    const resultsCount = document.getElementById('results-count');
    const noResults = document.getElementById('no-results');
    
    // Get items container
    const propertiesGrid = document.getElementById('properties-grid');
    const soldTable = document.getElementById('sold-table');
    const itemsContainer = propertiesGrid || soldTable;
    
    // CONFLICT FIX: Check if we are on a listing page. 
    // propertiesGrid exists on Home too, but sortSelect/applyFiltersBtn does not.
    // If we are on Home, we want search.js to handle it, not this script.
    if (!itemsContainer || (!sortSelect && !document.querySelector('.sold-table'))) return;

    let itemsSelector = '.sold-item';
    if (propertiesGrid) {
        itemsSelector = '.property-card';
    }

    // Pagination state
    const itemsPerPage = 6;
    let currentPage = 1;

    // Filter and sort function
    function filterAndSort() {
        // Reset to page 1 if triggered by filter change (handled by resetting currentPage before calling this in listeners)
        
        const allItems = Array.from(itemsContainer.querySelectorAll(itemsSelector));
        if (allItems.length === 0) return;

        // Get filter values
        let location = '';
        if (locationFilter) {
            location = locationFilter.value.toLowerCase().trim();
        }

        let propertyType = '';
        if (propertyTypeFilter) {
            propertyType = propertyTypeFilter.value;
        }

        let minPrice = 0;
        if (minPriceFilter && minPriceFilter.value) {
            minPrice = parseFloat(minPriceFilter.value);
        }

        let maxPrice = 999999999;
        if (maxPriceFilter && maxPriceFilter.value) {
            maxPrice = parseFloat(maxPriceFilter.value);
        }

        let timePeriod = 999;
        if (timePeriodFilter && timePeriodFilter.value) {
            timePeriod = parseInt(timePeriodFilter.value);
        }

        // Filter items
        const visibleItems = [];
        allItems.forEach(function(item) {
            const itemLocation = item.getAttribute('data-location') || '';
            const itemPropertyType = item.getAttribute('data-property-type') || '';
            const itemPrice = parseFloat(item.getAttribute('data-price')) || 0;
            const monthsAgo = parseInt(item.getAttribute('data-months-ago')) || 0;

            // Check filters
            let show = true;
            
            if (location && !itemLocation.toLowerCase().includes(location)) {
                show = false;
            }
            if (propertyType && itemPropertyType !== propertyType) {
                show = false;
            }
            if (itemPrice < minPrice || (maxPriceFilter && maxPriceFilter.value && itemPrice > maxPrice)) {
                if (itemPrice > maxPrice) show = false;
            }
            if (timePeriodFilter && monthsAgo > timePeriod) {
                show = false;
            }

            // Temporarily hide all
            item.style.display = 'none';

            if (show) {
                visibleItems.push(item);
            }
        });

        // Sort items
        if (sortSelect && visibleItems.length > 0) {
            const sortValue = sortSelect.value;
            
            visibleItems.sort(function(a, b) {
                if (sortValue === 'price-low') {
                    return (parseFloat(a.getAttribute('data-price')) || 0) - (parseFloat(b.getAttribute('data-price')) || 0);
                }
                if (sortValue === 'price-high') {
                    return (parseFloat(b.getAttribute('data-price')) || 0) - (parseFloat(a.getAttribute('data-price')) || 0);
                }
                if (sortValue === 'recent' && soldTable) {
                    return (parseInt(a.getAttribute('data-months-ago')) || 0) - (parseInt(b.getAttribute('data-months-ago')) || 0);
                }
                if (sortValue === 'popular') {
                    let badgeA = 0;
                    if (a.querySelector('.property-badge')) {
                        badgeA = 1;
                    } 
                    
                    let badgeB = 0;
                    if (b.querySelector('.property-badge')) {
                        badgeB = 1;
                    }
                    return badgeB - badgeA;
                }
                return 0;
            });
        }

        // Pagination Logic
        const totalItems = visibleItems.length;
        const totalPages = Math.ceil(totalItems / itemsPerPage);
        
        // Ensure currentPage is valid
        if (currentPage > totalPages) currentPage = totalPages || 1;
        if (currentPage < 1) currentPage = 1;
        if (totalItems === 0) currentPage = 1;

        const startIndex = (currentPage - 1) * itemsPerPage;
        const endIndex = startIndex + itemsPerPage;
        
        const pageItems = visibleItems.slice(startIndex, endIndex);

        // Re-order items in DOM and show page items
        visibleItems.forEach(function(item) {
             itemsContainer.appendChild(item); // Re-move to end to sort
        });

        pageItems.forEach(function(item) {
            item.style.display = ''; // Show only current page items
            if (soldTable) {
                item.style.display = 'flex'; // Restore flex for sold items
            } else {
                item.style.display = 'block'; // Restore block for cards
            }
        });

        // Update results count
        if (resultsCount) {
            let pageType = 'recently sold properties';
            if (propertiesGrid) {
                if (document.title.includes('Rent')) {
                    pageType = 'rental properties';
                } else {
                    pageType = 'properties';
                }
            }
            
            const endCount = Math.min(endIndex, totalItems);
            
            let startCount = 0;
            if (totalItems > 0) {
                startCount = startIndex + 1;
            }
            
            resultsCount.textContent = `Showing ${startCount}-${endCount} of ${totalItems} ${pageType}`;
        }

        // Show/hide no results message
        if (noResults) {
            if (visibleItems.length === 0) {
                noResults.style.display = 'block';
                itemsContainer.style.display = 'none';
            } else {
                noResults.style.display = 'none';
                if (soldTable) {
                    itemsContainer.style.display = 'block';
                } else {
                    itemsContainer.style.display = 'grid';
                }
            }
        }

        renderPagination(totalPages);
    }

    function renderPagination(totalPages) {
        let paginationContainer = document.querySelector('.pagination');
        if (!paginationContainer) {
            // Create if likely missing but section exists
            const section = document.querySelector('.properties-listing .container');
            if (section) {
                paginationContainer = document.createElement('div');
                paginationContainer.className = 'pagination';
                section.appendChild(paginationContainer);
            } else {
                return;
            }
        }

        paginationContainer.innerHTML = '';
        if (totalPages <= 1) return;

        // Previous Button
        if (currentPage > 1) {
             const prevBtn = document.createElement('button');
             prevBtn.className = 'page-btn';
             prevBtn.textContent = 'Prev';
             prevBtn.onclick = function() { 
                 currentPage--; 
                 filterAndSort(); 
                 window.scrollTo(0, 0); 
             };
             paginationContainer.appendChild(prevBtn);
        }

        // Page Numbers
        for (let i = 1; i <= totalPages; i++) {
            const btn = document.createElement('button');
            let activeClass = '';
            if (i === currentPage) {
                activeClass = 'active';
            }
            btn.className = `page-btn ${activeClass}`;
            btn.textContent = i;
            btn.onclick = function() { 
                currentPage = i; 
                filterAndSort(); 
                window.scrollTo(0, 0); 
            };
            paginationContainer.appendChild(btn);
        }

        // Next Button
        if (currentPage < totalPages) {
             const nextBtn = document.createElement('button');
             nextBtn.className = 'page-btn';
             nextBtn.textContent = 'Next';
             nextBtn.onclick = function() { 
                 currentPage++; 
                 filterAndSort(); 
                 window.scrollTo(0, 0); 
             };
             paginationContainer.appendChild(nextBtn);
        }
    }

    // Event listeners
    function onFilterChange() {
        currentPage = 1; // Reset to page 1 on filter change
        filterAndSort();
    }

    if (applyFiltersBtn) {
        applyFiltersBtn.addEventListener('click', onFilterChange);
    }

    if (locationFilter) {
        locationFilter.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                onFilterChange();
            }
        });
        locationFilter.addEventListener('input', onFilterChange);
    }

    if (propertyTypeFilter) {
        propertyTypeFilter.addEventListener('change', onFilterChange);
    }

    if (minPriceFilter) {
        minPriceFilter.addEventListener('change', onFilterChange);
    }

    if (maxPriceFilter) {
        maxPriceFilter.addEventListener('change', onFilterChange);
    }

    if (timePeriodFilter) {
        timePeriodFilter.addEventListener('change', onFilterChange);
    }

    if (sortSelect) {
        sortSelect.addEventListener('change', function() {
             currentPage = 1;
             filterAndSort(); 
        });
    }

    // Initial filter
    filterAndSort();
});

// Theme Toggle Logic
document.addEventListener('DOMContentLoaded', function() {
    const headerContent = document.querySelector('.header-content');
    if (!headerContent) return;

    // Create Toggle Button
    const themeBtn = document.createElement('button');
    themeBtn.id = 'theme-toggle';
    themeBtn.innerHTML = '🌙'; // Default to moon
    themeBtn.title = "Toggle Dark Mode";
    
    // Check saved preference
    const savedTheme = localStorage.getItem('cityscape_theme');
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-mode');
        themeBtn.innerHTML = '☀️';
    }

    // Toggle Function
    themeBtn.addEventListener('click', function() {
        document.body.classList.toggle('dark-mode');
        const isDark = document.body.classList.contains('dark-mode');
        
        // Update Icon
        if (isDark) {
            themeBtn.innerHTML = '☀️';
        } else {
            themeBtn.innerHTML = '🌙';
        }
        
        // Save Preference
        if (isDark) {
            localStorage.setItem('cityscape_theme', 'dark');
        } else {
            localStorage.setItem('cityscape_theme', 'light');
        }
    });

    // Append to Header
    headerContent.appendChild(themeBtn);
});
// Simple Visual Toggle for Like Button
function toggleFavorite(btn) {
    btn.classList.toggle('liked');
}
