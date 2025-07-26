// Simple test runner for promotions logic
// Run with: node tests/promotions.test.js

function clearLocalStorage() {
    if (typeof localStorage !== 'undefined') {
        localStorage.clear();
    } else {
        global.localStorage = {
            store: {},
            getItem(key) { return this.store[key] || null; },
            setItem(key, value) { this.store[key] = value; },
            removeItem(key) { delete this.store[key]; },
            clear() { this.store = {}; }
        };
    }
}

function addPromotion(promo) {
    let promotions = [];
    try {
        promotions = JSON.parse(localStorage.getItem('promotions') || '[]');
    } catch {}
    promotions.push(promo);
    localStorage.setItem('promotions', JSON.stringify(promotions));
}

function listPromotions() {
    let promotions = [];
    try {
        promotions = JSON.parse(localStorage.getItem('promotions') || '[]');
    } catch {}
    return promotions;
}

function testAddAndListPromotions() {
    clearLocalStorage();
    console.log('Test: Add and List Promotions');
    const promo1 = {
        type: 'item',
        start: '2024-06-01',
        end: '2024-06-10',
        rate: 20,
        category: null,
        brand: null,
        item: '12345'
    };
    const promo2 = {
        type: 'category',
        start: '2024-07-01',
        end: '2024-07-15',
        rate: 15,
        category: 'Shoes',
        brand: null,
        item: null
    };
    addPromotion(promo1);
    addPromotion(promo2);
    const promotions = listPromotions();
    if (promotions.length === 2 && promotions[0].type === 'item' && promotions[1].type === 'category') {
        console.log('PASS: Promotions added and listed correctly.');
    } else {
        console.error('FAIL: Promotions not added/listed as expected.', promotions);
    }
}

testAddAndListPromotions(); 