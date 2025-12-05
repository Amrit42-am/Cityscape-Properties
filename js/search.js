// Simple Property Search for Home Page

document.addEventListener('DOMContentLoaded', function() {
    // Get elements
    const tabButtons = document.querySelectorAll('.tab-btn');
    const locationInput = document.getElementById('location-input');
    const propertyTypeSelect = document.getElementById('property-type-select');
    const priceRangeSelect = document.getElementById('price-range-select');
    const searchBtn = document.getElementById('search-btn');
    const propertiesGrid = document.getElementById('properties-grid');
    const noResults = document.getElementById('no-results');
    const propertyCards = document.querySelectorAll('.property-card');

    let currentType = 'buy';

    // Update price range options
    function updatePriceRange(type) {
        priceRangeSelect.innerHTML = '<option value="">Price Range</option>';
        
        if (type === 'buy') {
            priceRangeSelect.innerHTML += '<option value="0-50">₹0 - ₹50 Lakhs</option>';
            priceRangeSelect.innerHTML += '<option value="50-100">₹50 Lakhs - ₹1 Crore</option>';
            priceRangeSelect.innerHTML += '<option value="100-200">₹1 Crore - ₹2 Crores</option>';
            priceRangeSelect.innerHTML += '<option value="200+">₹2 Crores+</option>';
        } else {
            priceRangeSelect.innerHTML += '<option value="0-30">₹0 - ₹30,000/month</option>';
            priceRangeSelect.innerHTML += '<option value="30-60">₹30,000 - ₹60,000/month</option>';
            priceRangeSelect.innerHTML += '<option value="60-100">₹60,000 - ₹1,00,000/month</option>';
            priceRangeSelect.innerHTML += '<option value="100+">₹1,00,000+/month</option>';
        }
    }

    // Tab switching
    tabButtons.forEach(function(button) {
        button.addEventListener('click', function() {
            tabButtons.forEach(function(btn) {
                btn.classList.remove('active');
            });
            this.classList.add('active');
            currentType = this.getAttribute('data-type');
            updatePriceRange(currentType);
            filterProperties();
        });
    });

    // Search button
    if (searchBtn) {
        searchBtn.addEventListener('click', filterProperties);
    }

    // Enter key
    if (locationInput) {
        locationInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                filterProperties();
            }
        });
    }

    // Filter function
    function filterProperties() {
        const location = locationInput.value.toLowerCase().trim();
        const propertyType = propertyTypeSelect.value;
        const priceRange = priceRangeSelect.value;
        let visibleCount = 0;

        propertyCards.forEach(function(card) {
            const cardType = card.getAttribute('data-type');
            const cardLocation = card.getAttribute('data-location').toLowerCase();
            const cardPropertyType = card.getAttribute('data-property-type');
            const cardPrice = parseFloat(card.getAttribute('data-price')) || 0;

            // Check type
            if (cardType !== currentType) {
                card.style.display = 'none';
                return;
            }

            // Check location
            let show = true;
            if (location && !cardLocation.includes(location)) {
                show = false;
            }

            // Check property type
            if (propertyType && cardPropertyType !== propertyType) {
                show = false;
            }

            // Check price range
            if (priceRange && show) {
                let priceMatch = false;
                
                if (currentType === 'buy') {
                    if (priceRange === '0-50' && cardPrice <= 50) priceMatch = true;
                    if (priceRange === '50-100' && cardPrice > 50 && cardPrice <= 100) priceMatch = true;
                    if (priceRange === '100-200' && cardPrice > 100 && cardPrice <= 200) priceMatch = true;
                    if (priceRange === '200+' && cardPrice > 200) priceMatch = true;
                } else {
                    if (priceRange === '0-30' && cardPrice <= 30) priceMatch = true;
                    if (priceRange === '30-60' && cardPrice > 30 && cardPrice <= 60) priceMatch = true;
                    if (priceRange === '60-100' && cardPrice > 60 && cardPrice <= 100) priceMatch = true;
                    if (priceRange === '100+' && cardPrice > 100) priceMatch = true;
                }
                
                if (!priceMatch) show = false;
            }

            // Show or hide
            if (show) {
                card.style.display = 'block';
                visibleCount++;
            } else {
                card.style.display = 'none';
            }
        });

        // Show/hide no results
        if (visibleCount === 0) {
            noResults.style.display = 'block';
            propertiesGrid.style.display = 'none';
        } else {
            noResults.style.display = 'none';
            propertiesGrid.style.display = 'grid';
        }
    }

    // Initial filter
    filterProperties();
});
