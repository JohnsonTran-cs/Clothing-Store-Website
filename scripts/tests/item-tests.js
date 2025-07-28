/**
 * Item Class Test Suite
 * 
 * To run these tests, execute the following command in your terminal:
 * node scripts/tests/item-tests.js
 * 
 * This test suite covers all methods in the Item class:
 * - Constructor
 * - calculateTotalStock()
 * - isValid()
 * - toJSON()
 * 
 * Updated to test new functionality including:
 * - Enhanced validation rules
 * - Better error handling
 * - Edge cases and data type handling
 */

const Item = require('../backend/item.js');

// Test utility functions
function assertEqual(actual, expected, testName) {
    if (actual === expected) {
        console.log(`✅ PASS: ${testName}`);
        return true;
    } else {
        console.log(`❌ FAIL: ${testName}`);
        console.log(`   Expected: ${expected}`);
        console.log(`   Actual: ${actual}`);
        return false;
    }
}

function assertDeepEqual(actual, expected, testName) {
    const actualStr = JSON.stringify(actual);
    const expectedStr = JSON.stringify(expected);
    if (actualStr === expectedStr) {
        console.log(`✅ PASS: ${testName}`);
        return true;
    } else {
        console.log(`❌ FAIL: ${testName}`);
        console.log(`   Expected: ${expectedStr}`);
        console.log(`   Actual: ${actualStr}`);
        return false;
    }
}

function assertTrue(condition, testName) {
    if (condition) {
        console.log(`✅ PASS: ${testName}`);
        return true;
    } else {
        console.log(`❌ FAIL: ${testName}`);
        return false;
    }
}

// Test results tracking
let totalTests = 0;
let passedTests = 0;

function runTest(testFunction, testName) {
    totalTests++;
    try {
        if (testFunction()) {
            passedTests++;
        }
    } catch (error) {
        console.log(`❌ ERROR: ${testName}`);
        console.log(`   Error: ${error.message}`);
    }
}

// Test Constructor
console.log('\n=== Testing Constructor ===');

runTest(() => {
    const item = new Item();
    return assertEqual(item.sku, '', 'Constructor with no parameters should set default values');
}, 'Constructor with no parameters');

runTest(() => {
    const item = new Item('SKU123', 'Test Product', 'Nike', 'Shoes', 99.99, 'Test description', {S: 5, M: 10}, ['img1.jpg'], 'Men', '#000000');
    return assertEqual(item.sku, 'SKU123', 'Constructor should set SKU correctly');
}, 'Constructor with all parameters - SKU');

runTest(() => {
    const item = new Item('SKU123', 'Test Product', 'Nike', 'Shoes', 99.99, 'Test description', {S: 5, M: 10}, ['img1.jpg'], 'Men', '#000000');
    return assertEqual(item.productName, 'Test Product', 'Constructor should set productName correctly');
}, 'Constructor with all parameters - productName');

runTest(() => {
    const item = new Item('SKU123', 'Test Product', 'Nike', 'Shoes', 99.99, 'Test description', {S: 5, M: 10}, ['img1.jpg'], 'Men', '#000000');
    return assertEqual(item.brand, 'Nike', 'Constructor should set brand correctly');
}, 'Constructor with all parameters - brand');

runTest(() => {
    const item = new Item('SKU123', 'Test Product', 'Nike', 'Shoes', 99.99, 'Test description', {S: 5, M: 10}, ['img1.jpg'], 'Men', '#000000');
    return assertEqual(item.category, 'Shoes', 'Constructor should set category correctly');
}, 'Constructor with all parameters - category');

runTest(() => {
    const item = new Item('SKU123', 'Test Product', 'Nike', 'Shoes', 99.99, 'Test description', {S: 5, M: 10}, ['img1.jpg'], 'Men', '#000000');
    return assertEqual(item.price, 99.99, 'Constructor should set price correctly');
}, 'Constructor with all parameters - price');

runTest(() => {
    const item = new Item('SKU123', 'Test Product', 'Nike', 'Shoes', 99.99, 'Test description', {S: 5, M: 10}, ['img1.jpg'], 'Men', '#000000');
    return assertEqual(item.description, 'Test description', 'Constructor should set description correctly');
}, 'Constructor with all parameters - description');

runTest(() => {
    const sizesQuantity = {S: 5, M: 10, L: 15};
    const item = new Item('SKU123', 'Test Product', 'Nike', 'Shoes', 99.99, 'Test description', sizesQuantity, ['img1.jpg'], 'Men', '#000000');
    return assertDeepEqual(item.sizesQuantity, sizesQuantity, 'Constructor should set sizesQuantity correctly');
}, 'Constructor with all parameters - sizesQuantity');

runTest(() => {
    const images = ['img1.jpg', 'img2.jpg'];
    const item = new Item('SKU123', 'Test Product', 'Nike', 'Shoes', 99.99, 'Test description', {S: 5, M: 10}, images, 'Men', '#000000');
    return assertDeepEqual(item.images, images, 'Constructor should set images correctly');
}, 'Constructor with all parameters - images');

runTest(() => {
    const item = new Item('SKU123', 'Test Product', 'Nike', 'Shoes', 99.99, 'Test description', {S: 5, M: 10}, ['img1.jpg'], 'Men', '#000000');
    return assertEqual(item.demographic, 'Men', 'Constructor should set demographic correctly');
}, 'Constructor with all parameters - demographic');

runTest(() => {
    const item = new Item('SKU123', 'Test Product', 'Nike', 'Shoes', 99.99, 'Test description', {S: 5, M: 10}, ['img1.jpg'], 'Men', '#000000');
    return assertEqual(item.color, '#000000', 'Constructor should set color correctly');
}, 'Constructor with all parameters - color');

runTest(() => {
    const item = new Item('SKU123', 'Test Product', 'Nike', 'Shoes', 99.99, 'Test description', {S: 5, M: 10}, ['img1.jpg'], 'Men', '#000000');
    return assertEqual(item.itemStock, 15, 'Constructor should calculate itemStock correctly');
}, 'Constructor should calculate itemStock');

runTest(() => {
    const item = new Item('SKU123', 'Test Product', 'Nike', 'Shoes', 99.99, 'Test description', {}, ['img1.jpg'], 'Men', '#000000');
    return assertEqual(item.itemStock, 0, 'Constructor should handle empty sizesQuantity');
}, 'Constructor with empty sizesQuantity');

// Test calculateTotalStock
console.log('\n=== Testing calculateTotalStock ===');

runTest(() => {
    const item = new Item('SKU123', 'Test Product', 'Nike', 'Shoes', 99.99, 'Test description', {S: 5, M: 10, L: 15}, ['img1.jpg'], 'Men', '#000000');
    return assertEqual(item.calculateTotalStock(), 30, 'calculateTotalStock should sum all quantities');
}, 'calculateTotalStock with multiple sizes');

runTest(() => {
    const item = new Item('SKU123', 'Test Product', 'Nike', 'Shoes', 99.99, 'Test description', {}, ['img1.jpg'], 'Men', '#000000');
    return assertEqual(item.calculateTotalStock(), 0, 'calculateTotalStock should return 0 for empty sizesQuantity');
}, 'calculateTotalStock with empty sizesQuantity');

runTest(() => {
    const item = new Item('SKU123', 'Test Product', 'Nike', 'Shoes', 99.99, 'Test description', {S: 0, M: 0, L: 0}, ['img1.jpg'], 'Men', '#000000');
    return assertEqual(item.calculateTotalStock(), 0, 'calculateTotalStock should return 0 for all zero quantities');
}, 'calculateTotalStock with zero quantities');

runTest(() => {
    const item = new Item('SKU123', 'Test Product', 'Nike', 'Shoes', 99.99, 'Test description', {S: '5', M: '10'}, ['img1.jpg'], 'Men', '#000000');
    return assertEqual(item.calculateTotalStock(), 15, 'calculateTotalStock should handle string quantities');
}, 'calculateTotalStock with string quantities');

runTest(() => {
    const item = new Item('SKU123', 'Test Product', 'Nike', 'Shoes', 99.99, 'Test description', {S: 5, M: 'invalid', L: 15}, ['img1.jpg'], 'Men', '#000000');
    return assertEqual(item.calculateTotalStock(), 20, 'calculateTotalStock should handle invalid quantities gracefully');
}, 'calculateTotalStock with invalid quantities');

runTest(() => {
    const item = new Item('SKU123', 'Test Product', 'Nike', 'Shoes', 99.99, 'Test description', null, ['img1.jpg'], 'Men', '#000000');
    // Manually set sizesQuantity to null to test edge case
    item.sizesQuantity = null;
    return assertEqual(item.calculateTotalStock(), 0, 'calculateTotalStock should handle null sizesQuantity');
}, 'calculateTotalStock with null sizesQuantity');

runTest(() => {
    const item = new Item('SKU123', 'Test Product', 'Nike', 'Shoes', 99.99, 'Test description', undefined, ['img1.jpg'], 'Men', '#000000');
    // Manually set sizesQuantity to undefined to test edge case
    item.sizesQuantity = undefined;
    return assertEqual(item.calculateTotalStock(), 0, 'calculateTotalStock should handle undefined sizesQuantity');
}, 'calculateTotalStock with undefined sizesQuantity');

// Test isValid
console.log('\n=== Testing isValid ===');

runTest(() => {
    const item = new Item('SKU123', 'Test Product', 'Nike', 'Shoes', 99.99, 'Test description', {S: 5, M: 10}, ['img1.jpg'], 'Men', '#000000');
    const result = item.isValid();
    return assertTrue(result.valid, 'Valid item should pass validation');
}, 'isValid with valid item');

runTest(() => {
    const item = new Item('', 'Test Product', 'Nike', 'Shoes', 99.99, 'Test description', {S: 5, M: 10}, ['img1.jpg'], 'Men', '#000000');
    const result = item.isValid();
    return assertTrue(!result.valid && result.error === 'SKU must be provided', 'Empty SKU should fail validation');
}, 'isValid with empty SKU');

runTest(() => {
    const item = new Item('SKU123', '', 'Nike', 'Shoes', 99.99, 'Test description', {S: 5, M: 10}, ['img1.jpg'], 'Men', '#000000');
    const result = item.isValid();
    return assertTrue(!result.valid && result.error === 'Product name must be a non-empty string', 'Empty product name should fail validation');
}, 'isValid with empty product name');

runTest(() => {
    const item = new Item('SKU123', 'Test Product', '', 'Shoes', 99.99, 'Test description', {S: 5, M: 10}, ['img1.jpg'], 'Men', '#000000');
    const result = item.isValid();
    return assertTrue(!result.valid && result.error === 'Brand must be a non-empty string', 'Empty brand should fail validation');
}, 'isValid with empty brand');

runTest(() => {
    const item = new Item('SKU123', 'Test Product', 'Nike', '', 99.99, 'Test description', {S: 5, M: 10}, ['img1.jpg'], 'Men', '#000000');
    const result = item.isValid();
    return assertTrue(!result.valid && result.error === 'Category must be selected', 'Empty category should fail validation');
}, 'isValid with empty category');

runTest(() => {
    const item = new Item('SKU123', 'Test Product', 'Nike', 'Shoes', -10, 'Test description', {S: 5, M: 10}, ['img1.jpg'], 'Men', '#000000');
    const result = item.isValid();
    return assertTrue(!result.valid && result.error === 'Price must not be negative', 'Negative price should fail validation');
}, 'isValid with negative price');

runTest(() => {
    const item = new Item('SKU123', 'Test Product', 'Nike', 'Shoes', 'invalid', 'Test description', {S: 5, M: 10}, ['img1.jpg'], 'Men', '#000000');
    const result = item.isValid();
    return assertTrue(!result.valid && result.error === 'Price must be a valid number', 'Invalid price should fail validation');
}, 'isValid with invalid price');

runTest(() => {
    const item = new Item('SKU123', 'Test Product', 'Nike', 'Shoes', 99.99, '', {S: 5, M: 10}, ['img1.jpg'], 'Men', '#000000');
    const result = item.isValid();
    return assertTrue(!result.valid && result.error === 'Description must be a non-empty string', 'Empty description should fail validation');
}, 'isValid with empty description');

runTest(() => {
    const item = new Item('SKU123', 'Test Product', 'Nike', 'Shoes', 99.99, 'Test description', {S: 5, M: 10}, ['img1.jpg'], '', '#000000');
    const result = item.isValid();
    return assertTrue(!result.valid && result.error === 'Demographic must be selected', 'Empty demographic should fail validation');
}, 'isValid with empty demographic');

runTest(() => {
    const item = new Item('SKU123', 'Test Product', 'Nike', 'Shoes', 99.99, 'Test description', {S: 5, M: 10}, ['img1.jpg'], 'Men', '');
    const result = item.isValid();
    return assertTrue(!result.valid && result.error === 'Color must be selected', 'Empty color should fail validation');
}, 'isValid with empty color');

runTest(() => {
    const item = new Item('SKU123', 'Test Product', 'Nike', 'Shoes', 99.99, 'Test description', null, ['img1.jpg'], 'Men', '#000000');
    // Manually set sizesQuantity to null after construction to test validation
    item.sizesQuantity = null;
    const result = item.isValid();
    return assertTrue(!result.valid && result.error === 'Quantity per size must be an object', 'Null sizesQuantity should fail validation');
}, 'isValid with null sizesQuantity');

runTest(() => {
    const item = new Item('SKU123', 'Test Product', 'Nike', 'Shoes', 99.99, 'Test description', {S: 5, M: 10}, 'not-an-array', 'Men', '#000000');
    const result = item.isValid();
    return assertTrue(!result.valid && result.error === 'Images must be an array', 'Non-array images should fail validation');
}, 'isValid with non-array images');

runTest(() => {
    const item = new Item('SKU123', 'Test Product', 'Nike', 'Shoes', 99.99, 'Test description', {S: 5, M: 10}, ['img1.jpg', ''], 'Men', '#000000');
    const result = item.isValid();
    return assertTrue(!result.valid && result.error === 'Image name at index 1 must be a non-empty string', 'Empty image name should fail validation');
}, 'isValid with empty image name');

runTest(() => {
    const item = new Item('SKU123', 'Test Product', 'Nike', 'Shoes', 99.99, 'Test description', {S: 5, M: 10}, [], 'Men', '#000000');
    const result = item.isValid();
    return assertTrue(result.valid, 'Empty images array should pass validation');
}, 'isValid with empty images array');

runTest(() => {
    const item = new Item('SKU123', 'Test Product', 'Nike', 'Shoes', 99.99, 'Test description', {S: 5, M: 10}, ['img1.jpg', 'img2.jpg', 'img3.jpg'], 'Men', '#000000');
    const result = item.isValid();
    return assertTrue(result.valid, 'Multiple images should pass validation');
}, 'isValid with multiple images');

runTest(() => {
    const item = new Item('SKU123', 'Test Product', 'Nike', 'Shoes', 99.99, 'Test description', {S: 5, M: 10}, ['img1.jpg'], 'Men', '#000000');
    // Test with whitespace-only strings
    item.productName = '   ';
    const result = item.isValid();
    return assertTrue(!result.valid && result.error === 'Product name must be a non-empty string', 'Whitespace-only product name should fail validation');
}, 'isValid with whitespace-only product name');

runTest(() => {
    const item = new Item('SKU123', 'Test Product', 'Nike', 'Shoes', 99.99, 'Test description', {S: 5, M: 10}, ['img1.jpg'], 'Men', '#000000');
    // Test with zero price
    item.price = 0;
    const result = item.isValid();
    return assertTrue(result.valid, 'Zero price should pass validation');
}, 'isValid with zero price');

// Test toJSON
console.log('\n=== Testing toJSON ===');

runTest(() => {
    const item = new Item('SKU123', 'Test Product', 'Nike', 'Shoes', 99.99, 'Test description', {S: 5, M: 10}, ['img1.jpg'], 'Men', '#000000');
    const json = item.toJSON();
    const expected = {
        SKU: 'SKU123',
        ProductName: 'Test Product',
        Brand: 'Nike',
        Category: 'Shoes',
        Price: 99.99,
        Description: 'Test description',
        SizesQuantity: {S: 5, M: 10},
        Images: ['img1.jpg'],
        Demographic: 'Men',
        Color: '#000000',
        ItemStock: 15
    };
    return assertDeepEqual(json, expected, 'toJSON should return correct structure');
}, 'toJSON with complete item');

runTest(() => {
    const item = new Item();
    const json = item.toJSON();
    const expected = {
        SKU: '',
        ProductName: '',
        Brand: '',
        Category: '',
        Price: 0,
        Description: '',
        SizesQuantity: {},
        Images: [],
        Demographic: '',
        Color: '#000000',
        ItemStock: 0
    };
    return assertDeepEqual(json, expected, 'toJSON should handle default values');
}, 'toJSON with default values');

runTest(() => {
    const item = new Item('SKU123', 'Test Product', 'Nike', 'Shoes', '99.99', 'Test description', {S: 5, M: 10}, ['img1.jpg'], 'Men', '#000000');
    const json = item.toJSON();
    return assertTrue(typeof json.Price === 'number', 'toJSON should convert price to number');
}, 'toJSON should convert price to number');

runTest(() => {
    const item = new Item('SKU123', 'Test Product', 'Nike', 'Shoes', 99.99, 'Test description', {S: 5, M: 10}, ['img1.jpg'], 'Men', '#000000');
    const json = item.toJSON();
    return assertTrue(json.ItemStock === 15, 'toJSON should include calculated ItemStock');
}, 'toJSON should include ItemStock');

runTest(() => {
    const item = new Item('SKU123', 'Test Product', 'Nike', 'Shoes', 99.99, 'Test description', {}, ['img1.jpg'], 'Men', '#000000');
    const json = item.toJSON();
    return assertTrue(json.ItemStock === 0, 'toJSON should handle zero ItemStock');
}, 'toJSON should handle zero ItemStock');

// Test edge cases and data type handling
console.log('\n=== Testing Edge Cases and Data Type Handling ===');

runTest(() => {
    const item = new Item('SKU123', 'Test Product', 'Nike', 'Shoes', 99.99, 'Test description', {S: 5, M: 10}, ['img1.jpg'], 'Men', '#000000');
    // Test with very long strings
    item.productName = 'A'.repeat(1000);
    const result = item.isValid();
    return assertTrue(result.valid, 'Very long product name should pass validation');
}, 'isValid with very long product name');

runTest(() => {
    const item = new Item('SKU123', 'Test Product', 'Nike', 'Shoes', 99.99, 'Test description', {S: 5, M: 10}, ['img1.jpg'], 'Men', '#000000');
    // Test with special characters
    item.productName = 'Product with special chars: !@#$%^&*()';
    const result = item.isValid();
    return assertTrue(result.valid, 'Product name with special characters should pass validation');
}, 'isValid with special characters in product name');

runTest(() => {
    const item = new Item('SKU123', 'Test Product', 'Nike', 'Shoes', 99.99, 'Test description', {S: 5, M: 10}, ['img1.jpg'], 'Men', '#000000');
    // Test with very large numbers
    item.price = 999999.99;
    const result = item.isValid();
    return assertTrue(result.valid, 'Very large price should pass validation');
}, 'isValid with very large price');

runTest(() => {
    const item = new Item('SKU123', 'Test Product', 'Nike', 'Shoes', 99.99, 'Test description', {S: 5, M: 10}, ['img1.jpg'], 'Men', '#000000');
    // Test with many sizes
    item.sizesQuantity = {
        'XS': 1, 'S': 2, 'M': 3, 'L': 4, 'XL': 5, 'XXL': 6, 'XXXL': 7
    };
    const result = item.isValid();
    return assertTrue(result.valid, 'Many sizes should pass validation');
}, 'isValid with many sizes');

runTest(() => {
    const item = new Item('SKU123', 'Test Product', 'Nike', 'Shoes', 99.99, 'Test description', {S: 5, M: 10}, ['img1.jpg'], 'Men', '#000000');
    // Test with many images
    item.images = ['img1.jpg', 'img2.jpg', 'img3.jpg', 'img4.jpg', 'img5.jpg'];
    const result = item.isValid();
    return assertTrue(result.valid, 'Many images should pass validation');
}, 'isValid with many images');

// Test Summary
console.log('\n=== Test Summary ===');
console.log(`Total Tests: ${totalTests}`);
console.log(`Passed: ${passedTests}`);
console.log(`Failed: ${totalTests - passedTests}`);
console.log(`Success Rate: ${((passedTests / totalTests) * 100).toFixed(2)}%`);

if (passedTests === totalTests) {
    console.log('\n🎉 All tests passed!');
    process.exit(0);
} else {
    console.log('\n❌ Some tests failed!');
    process.exit(1);
} 