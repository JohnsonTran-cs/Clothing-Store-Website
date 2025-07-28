/**
 * Admin Class Test Suite
 * 
 * To run these tests, execute the following command in your terminal:
 * node scripts/tests/admin-tests.js
 * 
 * This test suite covers all methods in the Admin class:
 * - Constructor
 * - generateSKU()
 * - generatePromotionId()
 * - createItem()
 * - createPromotion()
 * - readItem()
 * - readPromotion()
 * - updateItem()
 * - updatePromotion()
 * - deleteItem()
 * - deletePromotion()
 * 
 * Updated to test new functionality including:
 * - JSON string parsing for Images and SizesQuantity
 * - Better error handling
 * - Edge cases and validation
 * - Promotion management functions
 */

const fs = require('fs');
const path = require('path');
const Admin = require('../backend/admin.js');
const Item = require('../backend/item.js');
const Promotion = require('../backend/promotion.js');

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

// Setup test data directory
const testDataDir = path.join(__dirname, '../test-data');
const testItemsPath = path.join(testDataDir, 'test-items.json');
const testPromotionsPath = path.join(testDataDir, 'test-promotions.json');

// Ensure test directory exists
if (!fs.existsSync(testDataDir)) {
    fs.mkdirSync(testDataDir, { recursive: true });
}

// Helper function to create test admin with custom paths
function createTestAdmin() {
    const admin = new Admin();
    admin.itemsPath = testItemsPath;
    admin.promotionsPath = testPromotionsPath;
    return admin;
}

// Helper function to reset test data
function resetTestData() {
    if (fs.existsSync(testItemsPath)) {
        fs.unlinkSync(testItemsPath);
    }
    if (fs.existsSync(testPromotionsPath)) {
        fs.unlinkSync(testPromotionsPath);
    }
}

// Test Constructor
console.log('\n=== Testing Constructor ===');

runTest(() => {
    const admin = new Admin();
    return assertTrue(admin.itemsPath.includes('data/items/items.json'), 'Constructor should set itemsPath correctly');
}, 'Constructor should set itemsPath');

runTest(() => {
    const admin = new Admin();
    return assertTrue(admin.promotionsPath.includes('data/promotions/promotions.json'), 'Constructor should set promotionsPath correctly');
}, 'Constructor should set promotionsPath');

// Test generateSKU
console.log('\n=== Testing generateSKU ===');

runTest(() => {
    resetTestData();
    const admin = createTestAdmin();
    const sku = admin.generateSKU();
    return assertEqual(sku, 'SKU-00000-00000-00000', 'generateSKU should return default SKU when no items exist');
}, 'generateSKU with no existing items');

runTest(() => {
    resetTestData();
    const admin = createTestAdmin();
    
    // Create test items file with one item
    const testItems = [{
        SKU: 'SKU-00000-00000-00000',
        ProductName: 'Test Item',
        Brand: 'Test Brand',
        Category: 'Test Category',
        Price: 99.99,
        Description: 'Test Description',
        SizesQuantity: {S: 5, M: 10},
        Images: ['test.jpg'],
        Demographic: 'Men',
        Color: '#000000',
        ItemStock: 15
    }];
    
    fs.writeFileSync(testItemsPath, JSON.stringify(testItems, null, 2));
    
    const sku = admin.generateSKU();
    return assertEqual(sku, 'SKU-00000-00000-00001', 'generateSKU should increment SKU number based on existing items');
}, 'generateSKU with existing items');

runTest(() => {
    resetTestData();
    const admin = createTestAdmin();
    
    // Create test items file with multiple items
    const testItems = [
        { SKU: 'SKU-00000-00000-00000' },
        { SKU: 'SKU-00000-00000-00001' },
        { SKU: 'SKU-00000-00000-00002' }
    ];
    
    fs.writeFileSync(testItemsPath, JSON.stringify(testItems, null, 2));
    
    const sku = admin.generateSKU();
    return assertEqual(sku, 'SKU-00000-00000-00003', 'generateSKU should handle multiple existing items');
}, 'generateSKU with multiple existing items');

runTest(() => {
    resetTestData();
    const admin = createTestAdmin();
    
    // Test with corrupted JSON file
    fs.writeFileSync(testItemsPath, 'invalid json content');
    
    const sku = admin.generateSKU();
    return assertEqual(sku, 'SKU-00000-00000-00000', 'generateSKU should handle corrupted JSON file');
}, 'generateSKU with corrupted JSON file');

// Test generatePromotionId
console.log('\n=== Testing generatePromotionId ===');

runTest(() => {
    resetTestData();
    const admin = createTestAdmin();
    const promotionId = admin.generatePromotionId();
    return assertEqual(promotionId, 'PRM-00000-00000-00000', 'generatePromotionId should return default ID when no promotions exist');
}, 'generatePromotionId with no existing promotions');

runTest(() => {
    resetTestData();
    const admin = createTestAdmin();
    
    // Create test promotions file with one promotion
    const testPromotions = [{
        promotionId: 'PRM-00000-00000-00000',
        name: 'Test Promotion',
        type: 'category',
        start: '2024-01-01',
        startTime: '09:00',
        end: '2024-12-31',
        endTime: '18:00',
        rate: 20,
        target: 'Shoes',
        isActive: false
    }];
    
    fs.writeFileSync(testPromotionsPath, JSON.stringify(testPromotions, null, 2));
    
    const promotionId = admin.generatePromotionId();
    return assertEqual(promotionId, 'PRM-00000-00000-00001', 'generatePromotionId should increment ID number based on existing promotions');
}, 'generatePromotionId with existing promotions');

runTest(() => {
    resetTestData();
    const admin = createTestAdmin();
    
    // Create test promotions file with multiple promotions
    const testPromotions = [
        { promotionId: 'PRM-00000-00000-00000' },
        { promotionId: 'PRM-00000-00000-00001' },
        { promotionId: 'PRM-00000-00000-00002' }
    ];
    
    fs.writeFileSync(testPromotionsPath, JSON.stringify(testPromotions, null, 2));
    
    const promotionId = admin.generatePromotionId();
    return assertEqual(promotionId, 'PRM-00000-00000-00003', 'generatePromotionId should handle multiple existing promotions');
}, 'generatePromotionId with multiple existing promotions');

runTest(() => {
    resetTestData();
    const admin = createTestAdmin();
    
    // Test with corrupted JSON file
    fs.writeFileSync(testPromotionsPath, 'invalid json content');
    
    const promotionId = admin.generatePromotionId();
    return assertEqual(promotionId, 'PRM-00000-00000-00000', 'generatePromotionId should handle corrupted JSON file');
}, 'generatePromotionId with corrupted JSON file');

// Test createItem
console.log('\n=== Testing createItem ===');

runTest(async () => {
    resetTestData();
    const admin = createTestAdmin();
    
    const formData = {
        ProductName: 'Test Product',
        Brand: 'Nike',
        Category: 'Shoes',
        Price: 99.99,
        Description: 'Test description',
        SizesQuantity: {S: 5, M: 10},
        Images: ['img1.jpg'],
        Demographic: 'Men',
        Color: '#000000'
    };
    
    const result = await admin.createItem(formData);
    return assertTrue(result.success, 'createItem should succeed with valid data');
}, 'createItem with valid data');

runTest(async () => {
    resetTestData();
    const admin = createTestAdmin();
    
    const formData = {
        ProductName: 'Test Product',
        Brand: 'Nike',
        Category: 'Shoes',
        Price: 99.99,
        Description: 'Test description',
        SizesQuantity: {S: 5, M: 10},
        Images: ['img1.jpg'],
        Demographic: 'Men',
        Color: '#000000'
    };
    
    const result = await admin.createItem(formData);
    return assertTrue(result.item.SKU.startsWith('SKU-00000-00000-'), 'createItem should generate SKU');
}, 'createItem should generate SKU');

runTest(async () => {
    resetTestData();
    const admin = createTestAdmin();
    
    const formData = {
        ProductName: '', // Invalid: empty product name
        Brand: 'Nike',
        Category: 'Shoes',
        Price: 99.99,
        Description: 'Test description',
        SizesQuantity: {S: 5, M: 10},
        Images: ['img1.jpg'],
        Demographic: 'Men',
        Color: '#000000'
    };
    
    const result = await admin.createItem(formData);
    return assertTrue(!result.success && result.error.includes('Product name'), 'createItem should fail with invalid data');
}, 'createItem with invalid data');

runTest(async () => {
    resetTestData();
    const admin = createTestAdmin();
    
    const formData = {
        ProductName: 'Test Product',
        Brand: 'Nike',
        Category: 'Shoes',
        Price: 99.99,
        Description: 'Test description',
        SizesQuantity: '{"S": 5, "M": 10}', // JSON string
        Images: '["img1.jpg"]', // JSON string
        Demographic: 'Men',
        Color: '#000000'
    };
    
    const result = await admin.createItem(formData);
    return assertTrue(result.success, 'createItem should parse JSON strings');
}, 'createItem with JSON string data');

runTest(async () => {
    resetTestData();
    const admin = createTestAdmin();
    
    const formData = {
        ProductName: 'Test Product',
        Brand: 'Nike',
        Category: 'Shoes',
        Price: 99.99,
        Description: 'Test description',
        SizesQuantity: 'invalid json', // Invalid JSON string
        Images: '["img1.jpg"]',
        Demographic: 'Men',
        Color: '#000000'
    };
    
    const result = await admin.createItem(formData);
    return assertTrue(result.success && Object.keys(result.item.SizesQuantity).length === 0, 'createItem should handle invalid JSON strings gracefully');
}, 'createItem with invalid JSON string data');

runTest(async () => {
    resetTestData();
    const admin = createTestAdmin();
    
    const formData = {
        ProductName: 'Test Product',
        Brand: 'Nike',
        Category: 'Shoes',
        Price: 99.99,
        Description: 'Test description',
        // Missing SizesQuantity and Images
        Demographic: 'Men',
        Color: '#000000'
    };
    
    const result = await admin.createItem(formData);
    return assertTrue(result.success && Array.isArray(result.item.SizesQuantity) && Array.isArray(result.item.Images), 'createItem should handle missing optional fields');
}, 'createItem with missing optional fields');

runTest(async () => {
    resetTestData();
    const admin = createTestAdmin();
    
    const formData = {
        ProductName: 'Test Product',
        Brand: 'Nike',
        Category: 'Shoes',
        Price: 99.99,
        Description: 'Test description',
        SizesQuantity: null, // Null value
        Images: null, // Null value
        Demographic: 'Men',
        Color: '#000000'
    };
    
    const result = await admin.createItem(formData);
    return assertTrue(result.success && typeof result.item.SizesQuantity === 'object' && Array.isArray(result.item.Images), 'createItem should handle null values gracefully');
}, 'createItem with null values');

// Test createPromotion
console.log('\n=== Testing createPromotion ===');

runTest(async () => {
    resetTestData();
    const admin = createTestAdmin();
    
    const formData = {
        name: 'Test Promotion',
        type: 'category',
        start: '2024-01-01',
        startTime: '09:00',
        end: '2024-12-31',
        endTime: '18:00',
        rate: 20,
        target: 'Shoes'
    };
    
    const result = await admin.createPromotion(formData);
    return assertTrue(result.success, 'createPromotion should succeed with valid data');
}, 'createPromotion with valid data');

runTest(async () => {
    resetTestData();
    const admin = createTestAdmin();
    
    const formData = {
        name: 'Test Promotion',
        type: 'category',
        start: '2024-01-01',
        startTime: '09:00',
        end: '2024-12-31',
        endTime: '18:00',
        rate: 20,
        target: 'Shoes'
    };
    
    const result = await admin.createPromotion(formData);
    return assertTrue(result.promotion.promotionId.startsWith('PRM-00000-00000-'), 'createPromotion should generate promotion ID');
}, 'createPromotion should generate promotion ID');

runTest(async () => {
    resetTestData();
    const admin = createTestAdmin();
    
    const formData = {
        name: '', // Invalid: empty name
        type: 'category',
        start: '2024-01-01',
        startTime: '09:00',
        end: '2024-12-31',
        endTime: '18:00',
        rate: 20,
        target: 'Shoes'
    };
    
    const result = await admin.createPromotion(formData);
    return assertTrue(!result.success && result.error.includes('Promotion name'), 'createPromotion should fail with invalid data');
}, 'createPromotion with invalid data');

runTest(async () => {
    resetTestData();
    const admin = createTestAdmin();
    
    const formData = {
        name: 'Test Promotion',
        type: 'all', // All type doesn't require target
        start: '2024-01-01',
        startTime: '09:00',
        end: '2024-12-31',
        endTime: '18:00',
        rate: 20
        // No target field
    };
    
    const result = await admin.createPromotion(formData);
    return assertTrue(result.success, 'createPromotion should succeed with all type without target');
}, 'createPromotion with all type without target');

// Test readItem
console.log('\n=== Testing readItem ===');

runTest(() => {
    resetTestData();
    const admin = createTestAdmin();
    
    // Create test items file
    const testItems = [{
        SKU: 'SKU-00000-00000-00000',
        ProductName: 'Test Item',
        Brand: 'Test Brand',
        Category: 'Test Category',
        Price: 99.99,
        Description: 'Test Description',
        SizesQuantity: {S: 5, M: 10},
        Images: ['test.jpg'],
        Demographic: 'Men',
        Color: '#000000',
        ItemStock: 15
    }];
    
    fs.writeFileSync(testItemsPath, JSON.stringify(testItems, null, 2));
    
    const result = admin.readItem('SKU-00000-00000-00000');
    return assertTrue(result.success && result.item.ProductName === 'Test Item', 'readItem should find existing item');
}, 'readItem with existing SKU');

runTest(() => {
    resetTestData();
    const admin = createTestAdmin();
    
    // Create test items file
    const testItems = [{
        SKU: 'SKU-00000-00000-00000',
        ProductName: 'Test Item'
    }];
    
    fs.writeFileSync(testItemsPath, JSON.stringify(testItems, null, 2));
    
    const result = admin.readItem('SKU-00000-00000-00001');
    return assertTrue(!result.success && result.error === 'Item not found', 'readItem should fail for non-existent SKU');
}, 'readItem with non-existent SKU');

runTest(() => {
    resetTestData();
    const admin = createTestAdmin();
    
    const result = admin.readItem('SKU-00000-00000-00000');
    return assertTrue(!result.success, 'readItem should handle missing file gracefully');
}, 'readItem with missing file');

runTest(() => {
    resetTestData();
    const admin = createTestAdmin();
    
    // Create corrupted JSON file
    fs.writeFileSync(testItemsPath, 'invalid json content');
    
    const result = admin.readItem('SKU-00000-00000-00000');
    return assertTrue(!result.success, 'readItem should handle corrupted JSON file gracefully');
}, 'readItem with corrupted JSON file');

// Test readPromotion
console.log('\n=== Testing readPromotion ===');

runTest(() => {
    resetTestData();
    const admin = createTestAdmin();
    
    // Create test promotions file
    const testPromotions = [{
        promotionId: 'PRM-00000-00000-00000',
        name: 'Test Promotion',
        type: 'category',
        start: '2024-01-01',
        startTime: '09:00',
        end: '2024-12-31',
        endTime: '18:00',
        rate: 20,
        target: 'Shoes',
        isActive: false
    }];
    
    fs.writeFileSync(testPromotionsPath, JSON.stringify(testPromotions, null, 2));
    
    const result = admin.readPromotion('PRM-00000-00000-00000');
    return assertTrue(result.success && result.promotion.name === 'Test Promotion', 'readPromotion should find existing promotion');
}, 'readPromotion with existing promotion ID');

runTest(() => {
    resetTestData();
    const admin = createTestAdmin();
    
    // Create test promotions file
    const testPromotions = [{
        promotionId: 'PRM-00000-00000-00000',
        name: 'Test Promotion'
    }];
    
    fs.writeFileSync(testPromotionsPath, JSON.stringify(testPromotions, null, 2));
    
    const result = admin.readPromotion('PRM-00000-00000-00001');
    return assertTrue(!result.success && result.error === 'Promotion not found', 'readPromotion should fail for non-existent promotion ID');
}, 'readPromotion with non-existent promotion ID');

runTest(() => {
    resetTestData();
    const admin = createTestAdmin();
    
    const result = admin.readPromotion('PRM-00000-00000-00000');
    return assertTrue(!result.success, 'readPromotion should handle missing file gracefully');
}, 'readPromotion with missing file');

runTest(() => {
    resetTestData();
    const admin = createTestAdmin();
    
    // Create corrupted JSON file
    fs.writeFileSync(testPromotionsPath, 'invalid json content');
    
    const result = admin.readPromotion('PRM-00000-00000-00000');
    return assertTrue(!result.success, 'readPromotion should handle corrupted JSON file gracefully');
}, 'readPromotion with corrupted JSON file');

// Test updateItem
console.log('\n=== Testing updateItem ===');

runTest(async () => {
    resetTestData();
    const admin = createTestAdmin();
    
    // Create test items file
    const testItems = [{
        SKU: 'SKU-00000-00000-00000',
        ProductName: 'Original Name',
        Brand: 'Nike',
        Category: 'Shoes',
        Price: 99.99,
        Description: 'Original description',
        SizesQuantity: {S: 5, M: 10},
        Images: ['original.jpg'],
        Demographic: 'Men',
        Color: '#000000',
        ItemStock: 15
    }];
    
    fs.writeFileSync(testItemsPath, JSON.stringify(testItems, null, 2));
    
    const updateData = {
        ProductName: 'Updated Name',
        Description: 'Updated description'
    };
    
    const result = await admin.updateItem('SKU-00000-00000-00000', updateData);
    return assertTrue(result.success && result.item.ProductName === 'Updated Name', 'updateItem should update existing item');
}, 'updateItem with valid data');

runTest(async () => {
    resetTestData();
    const admin = createTestAdmin();
    
    // Create test items file
    const testItems = [{
        SKU: 'SKU-00000-00000-00000',
        ProductName: 'Test Item',
        Brand: 'Nike',
        Category: 'Shoes',
        Price: 99.99,
        Description: 'Test description',
        SizesQuantity: {S: 5, M: 10},
        Images: ['test.jpg'],
        Demographic: 'Men',
        Color: '#000000',
        ItemStock: 15
    }];
    
    fs.writeFileSync(testItemsPath, JSON.stringify(testItems, null, 2));
    
    const updateData = {
        ProductName: '' // Invalid: empty product name
    };
    
    const result = await admin.updateItem('SKU-00000-00000-00000', updateData);
    return assertTrue(!result.success && result.error.includes('Product name'), 'updateItem should fail with invalid data');
}, 'updateItem with invalid data');

runTest(async () => {
    resetTestData();
    const admin = createTestAdmin();
    
    // Create test items file
    const testItems = [{
        SKU: 'SKU-00000-00000-00000',
        ProductName: 'Test Item'
    }];
    
    fs.writeFileSync(testItemsPath, JSON.stringify(testItems, null, 2));
    
    const updateData = {
        ProductName: 'Updated Name'
    };
    
    const result = await admin.updateItem('SKU-00000-00000-00001', updateData);
    return assertTrue(!result.success && result.error === 'Item not found', 'updateItem should fail for non-existent SKU');
}, 'updateItem with non-existent SKU');

runTest(async () => {
    resetTestData();
    const admin = createTestAdmin();
    
    // Create test items file
    const testItems = [{
        SKU: 'SKU-00000-00000-00000',
        ProductName: 'Test Item',
        Brand: 'Nike',
        Category: 'Shoes',
        Price: 99.99,
        Description: 'Test description',
        SizesQuantity: {S: 5, M: 10},
        Images: ['test.jpg'],
        Demographic: 'Men',
        Color: '#000000',
        ItemStock: 15
    }];
    
    fs.writeFileSync(testItemsPath, JSON.stringify(testItems, null, 2));
    
    const updateData = {
        SizesQuantity: '{"L": 20, "XL": 5}', // JSON string
        Images: '["new1.jpg", "new2.jpg"]' // JSON string
    };
    
    const result = await admin.updateItem('SKU-00000-00000-00000', updateData);
    return assertTrue(result.success && result.item.SizesQuantity.L === 20 && result.item.Images.includes('new1.jpg'), 'updateItem should parse JSON strings');
}, 'updateItem with JSON string data');

runTest(async () => {
    resetTestData();
    const admin = createTestAdmin();
    
    // Create test items file
    const testItems = [{
        SKU: 'SKU-00000-00000-00000',
        ProductName: 'Test Item',
        Brand: 'Nike',
        Category: 'Shoes',
        Price: 99.99,
        Description: 'Test description',
        SizesQuantity: {S: 5, M: 10},
        Images: ['test.jpg'],
        Demographic: 'Men',
        Color: '#000000',
        ItemStock: 15
    }];
    
    fs.writeFileSync(testItemsPath, JSON.stringify(testItems, null, 2));
    
    const updateData = {
        SizesQuantity: 'invalid json', // Invalid JSON string
        Images: '["valid.jpg"]'
    };
    
    const result = await admin.updateItem('SKU-00000-00000-00000', updateData);
    return assertTrue(result.success && Object.keys(result.item.SizesQuantity).length === 0, 'updateItem should handle invalid JSON strings gracefully');
}, 'updateItem with invalid JSON string data');

// Test updatePromotion
console.log('\n=== Testing updatePromotion ===');

runTest(async () => {
    resetTestData();
    const admin = createTestAdmin();
    
    // Create test promotions file
    const testPromotions = [{
        promotionId: 'PRM-00000-00000-00000',
        name: 'Original Name',
        type: 'category',
        start: '2024-01-01',
        startTime: '09:00',
        end: '2024-12-31',
        endTime: '18:00',
        rate: 20,
        target: 'Shoes',
        isActive: false
    }];
    
    fs.writeFileSync(testPromotionsPath, JSON.stringify(testPromotions, null, 2));
    
    const updateData = {
        name: 'Updated Name',
        rate: 25
    };
    
    const result = await admin.updatePromotion('PRM-00000-00000-00000', updateData);
    return assertTrue(result.success && result.promotion.name === 'Updated Name' && result.promotion.rate === 25, 'updatePromotion should update existing promotion');
}, 'updatePromotion with valid data');

runTest(async () => {
    resetTestData();
    const admin = createTestAdmin();
    
    // Create test promotions file
    const testPromotions = [{
        promotionId: 'PRM-00000-00000-00000',
        name: 'Test Promotion',
        type: 'category',
        start: '2024-01-01',
        startTime: '09:00',
        end: '2024-12-31',
        endTime: '18:00',
        rate: 20,
        target: 'Shoes',
        isActive: false
    }];
    
    fs.writeFileSync(testPromotionsPath, JSON.stringify(testPromotions, null, 2));
    
    const updateData = {
        name: '' // Invalid: empty name
    };
    
    const result = await admin.updatePromotion('PRM-00000-00000-00000', updateData);
    return assertTrue(!result.success && result.error.includes('Promotion name'), 'updatePromotion should fail with invalid data');
}, 'updatePromotion with invalid data');

runTest(async () => {
    resetTestData();
    const admin = createTestAdmin();
    
    // Create test promotions file
    const testPromotions = [{
        promotionId: 'PRM-00000-00000-00000',
        name: 'Test Promotion'
    }];
    
    fs.writeFileSync(testPromotionsPath, JSON.stringify(testPromotions, null, 2));
    
    const updateData = {
        name: 'Updated Name'
    };
    
    const result = await admin.updatePromotion('PRM-00000-00000-00001', updateData);
    return assertTrue(!result.success && result.error === 'Promotion not found', 'updatePromotion should fail for non-existent promotion ID');
}, 'updatePromotion with non-existent promotion ID');

// Test deleteItem
console.log('\n=== Testing deleteItem ===');

runTest(() => {
    resetTestData();
    const admin = createTestAdmin();
    
    // Create test items file
    const testItems = [
        {
            SKU: 'SKU-00000-00000-00000',
            ProductName: 'Item 1'
        },
        {
            SKU: 'SKU-00000-00000-00001',
            ProductName: 'Item 2'
        }
    ];
    
    fs.writeFileSync(testItemsPath, JSON.stringify(testItems, null, 2));
    
    const result = admin.deleteItem('SKU-00000-00000-00000');
    
    if (!result.success) {
        return false;
    }
    
    // Verify item was actually deleted
    const remainingItems = JSON.parse(fs.readFileSync(testItemsPath, 'utf8'));
    return assertTrue(remainingItems.length === 1 && remainingItems[0].SKU === 'SKU-00000-00000-00001', 'deleteItem should remove item from file');
}, 'deleteItem with existing SKU');

runTest(() => {
    resetTestData();
    const admin = createTestAdmin();
    
    // Create test items file
    const testItems = [{
        SKU: 'SKU-00000-00000-00000',
        ProductName: 'Test Item'
    }];
    
    fs.writeFileSync(testItemsPath, JSON.stringify(testItems, null, 2));
    
    const result = admin.deleteItem('SKU-00000-00000-00001');
    return assertTrue(!result.success && result.error === 'Item not found', 'deleteItem should fail for non-existent SKU');
}, 'deleteItem with non-existent SKU');

runTest(() => {
    resetTestData();
    const admin = createTestAdmin();
    
    const result = admin.deleteItem('SKU-00000-00000-00000');
    return assertTrue(!result.success, 'deleteItem should handle missing file gracefully');
}, 'deleteItem with missing file');

runTest(() => {
    resetTestData();
    const admin = createTestAdmin();
    
    // Create corrupted JSON file
    fs.writeFileSync(testItemsPath, 'invalid json content');
    
    const result = admin.deleteItem('SKU-00000-00000-00000');
    return assertTrue(!result.success, 'deleteItem should handle corrupted JSON file gracefully');
}, 'deleteItem with corrupted JSON file');

runTest(() => {
    resetTestData();
    const admin = createTestAdmin();
    
    // Create test items file with multiple items
    const testItems = [
        { SKU: 'SKU-00000-00000-00000', ProductName: 'Item 1' },
        { SKU: 'SKU-00000-00000-00001', ProductName: 'Item 2' },
        { SKU: 'SKU-00000-00000-00002', ProductName: 'Item 3' }
    ];
    
    fs.writeFileSync(testItemsPath, JSON.stringify(testItems, null, 2));
    
    // Delete middle item
    const result = admin.deleteItem('SKU-00000-00000-00001');
    
    if (!result.success) {
        return false;
    }
    
    // Verify correct item was deleted and others remain
    const remainingItems = JSON.parse(fs.readFileSync(testItemsPath, 'utf8'));
    return assertTrue(
        remainingItems.length === 2 && 
        remainingItems[0].SKU === 'SKU-00000-00000-00000' && 
        remainingItems[1].SKU === 'SKU-00000-00000-00002',
        'deleteItem should remove correct item and preserve others'
    );
}, 'deleteItem should remove correct item from multiple items');

// Test deletePromotion
console.log('\n=== Testing deletePromotion ===');

runTest(() => {
    resetTestData();
    const admin = createTestAdmin();
    
    // Create test promotions file
    const testPromotions = [
        {
            promotionId: 'PRM-00000-00000-00000',
            name: 'Promotion 1'
        },
        {
            promotionId: 'PRM-00000-00000-00001',
            name: 'Promotion 2'
        }
    ];
    
    fs.writeFileSync(testPromotionsPath, JSON.stringify(testPromotions, null, 2));
    
    const result = admin.deletePromotion('PRM-00000-00000-00000');
    
    if (!result.success) {
        return false;
    }
    
    // Verify promotion was actually deleted
    const remainingPromotions = JSON.parse(fs.readFileSync(testPromotionsPath, 'utf8'));
    return assertTrue(remainingPromotions.length === 1 && remainingPromotions[0].promotionId === 'PRM-00000-00000-00001', 'deletePromotion should remove promotion from file');
}, 'deletePromotion with existing promotion ID');

runTest(() => {
    resetTestData();
    const admin = createTestAdmin();
    
    // Create test promotions file
    const testPromotions = [{
        promotionId: 'PRM-00000-00000-00000',
        name: 'Test Promotion'
    }];
    
    fs.writeFileSync(testPromotionsPath, JSON.stringify(testPromotions, null, 2));
    
    const result = admin.deletePromotion('PRM-00000-00000-00001');
    return assertTrue(!result.success && result.error === 'Promotion not found', 'deletePromotion should fail for non-existent promotion ID');
}, 'deletePromotion with non-existent promotion ID');

runTest(() => {
    resetTestData();
    const admin = createTestAdmin();
    
    const result = admin.deletePromotion('PRM-00000-00000-00000');
    return assertTrue(!result.success, 'deletePromotion should handle missing file gracefully');
}, 'deletePromotion with missing file');

runTest(() => {
    resetTestData();
    const admin = createTestAdmin();
    
    // Create corrupted JSON file
    fs.writeFileSync(testPromotionsPath, 'invalid json content');
    
    const result = admin.deletePromotion('PRM-00000-00000-00000');
    return assertTrue(!result.success, 'deletePromotion should handle corrupted JSON file gracefully');
}, 'deletePromotion with corrupted JSON file');

runTest(() => {
    resetTestData();
    const admin = createTestAdmin();
    
    // Create test promotions file with multiple promotions
    const testPromotions = [
        { promotionId: 'PRM-00000-00000-00000', name: 'Promotion 1' },
        { promotionId: 'PRM-00000-00000-00001', name: 'Promotion 2' },
        { promotionId: 'PRM-00000-00000-00002', name: 'Promotion 3' }
    ];
    
    fs.writeFileSync(testPromotionsPath, JSON.stringify(testPromotions, null, 2));
    
    // Delete middle promotion
    const result = admin.deletePromotion('PRM-00000-00000-00001');
    
    if (!result.success) {
        return false;
    }
    
    // Verify correct promotion was deleted and others remain
    const remainingPromotions = JSON.parse(fs.readFileSync(testPromotionsPath, 'utf8'));
    return assertTrue(
        remainingPromotions.length === 2 && 
        remainingPromotions[0].promotionId === 'PRM-00000-00000-00000' && 
        remainingPromotions[1].promotionId === 'PRM-00000-00000-00002',
        'deletePromotion should remove correct promotion and preserve others'
    );
}, 'deletePromotion should remove correct promotion from multiple promotions');

// Test Summary
console.log('\n=== Test Summary ===');
console.log(`Total Tests: ${totalTests}`);
console.log(`Passed: ${passedTests}`);
console.log(`Failed: ${totalTests - passedTests}`);
console.log(`Success Rate: ${((passedTests / totalTests) * 100).toFixed(2)}%`);

// Cleanup test data
try {
    if (fs.existsSync(testItemsPath)) {
        fs.unlinkSync(testItemsPath);
    }
    if (fs.existsSync(testPromotionsPath)) {
        fs.unlinkSync(testPromotionsPath);
    }
    if (fs.existsSync(testDataDir)) {
        fs.rmdirSync(testDataDir);
    }
} catch (error) {
    // Ignore cleanup errors
}

if (passedTests === totalTests) {
    console.log('\n🎉 All tests passed!');
    process.exit(0);
} else {
    console.log('\n❌ Some tests failed!');
    process.exit(1);
} 