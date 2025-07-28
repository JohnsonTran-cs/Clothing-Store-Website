/**
 * Promotion Class Test Suite
 * 
 * To run these tests, execute the following command in your terminal:
 * node scripts/tests/promotion-tests.js
 * 
 * This test suite covers all methods in the Promotion class:
 * - Constructor
 * - checkIfActive()
 * - isExpired()
 * - isPending()
 * - isValid()
 * - toJSON()
 */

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

// Test Constructor
console.log('\n=== Testing Constructor ===');

runTest(() => {
    const promotion = new Promotion();
    return assertEqual(promotion.promotionId, '', 'Constructor with no parameters should set default values');
}, 'Constructor with no parameters');

runTest(() => {
    const promotion = new Promotion('PRM123', 'Test Promotion', 'category', '2024-01-01', '09:00', '2024-12-31', '18:00', 20, 'Shoes');
    return assertEqual(promotion.promotionId, 'PRM123', 'Constructor should set promotionId correctly');
}, 'Constructor with all parameters - promotionId');

runTest(() => {
    const promotion = new Promotion('PRM123', 'Test Promotion', 'category', '2024-01-01', '09:00', '2024-12-31', '18:00', 20, 'Shoes');
    return assertEqual(promotion.name, 'Test Promotion', 'Constructor should set name correctly');
}, 'Constructor with all parameters - name');

runTest(() => {
    const promotion = new Promotion('PRM123', 'Test Promotion', 'category', '2024-01-01', '09:00', '2024-12-31', '18:00', 20, 'Shoes');
    return assertEqual(promotion.type, 'category', 'Constructor should set type correctly');
}, 'Constructor with all parameters - type');

runTest(() => {
    const promotion = new Promotion('PRM123', 'Test Promotion', 'category', '2024-01-01', '09:00', '2024-12-31', '18:00', 20, 'Shoes');
    return assertEqual(promotion.start, '2024-01-01', 'Constructor should set start correctly');
}, 'Constructor with all parameters - start');

runTest(() => {
    const promotion = new Promotion('PRM123', 'Test Promotion', 'category', '2024-01-01', '09:00', '2024-12-31', '18:00', 20, 'Shoes');
    return assertEqual(promotion.startTime, '09:00', 'Constructor should set startTime correctly');
}, 'Constructor with all parameters - startTime');

runTest(() => {
    const promotion = new Promotion('PRM123', 'Test Promotion', 'category', '2024-01-01', '09:00', '2024-12-31', '18:00', 20, 'Shoes');
    return assertEqual(promotion.end, '2024-12-31', 'Constructor should set end correctly');
}, 'Constructor with all parameters - end');

runTest(() => {
    const promotion = new Promotion('PRM123', 'Test Promotion', 'category', '2024-01-01', '09:00', '2024-12-31', '18:00', 20, 'Shoes');
    return assertEqual(promotion.endTime, '18:00', 'Constructor should set endTime correctly');
}, 'Constructor with all parameters - endTime');

runTest(() => {
    const promotion = new Promotion('PRM123', 'Test Promotion', 'category', '2024-01-01', '09:00', '2024-12-31', '18:00', 20, 'Shoes');
    return assertEqual(promotion.rate, 20, 'Constructor should set rate correctly');
}, 'Constructor with all parameters - rate');

runTest(() => {
    const promotion = new Promotion('PRM123', 'Test Promotion', 'category', '2024-01-01', '09:00', '2024-12-31', '18:00', 20, 'Shoes');
    return assertEqual(promotion.target, 'Shoes', 'Constructor should set target correctly');
}, 'Constructor with all parameters - target');

// Test checkIfActive
console.log('\n=== Testing checkIfActive ===');

runTest(() => {
    const now = new Date();
    const startDate = new Date(now.getTime() - 24 * 60 * 60 * 1000); // Yesterday
    const endDate = new Date(now.getTime() + 24 * 60 * 60 * 1000);   // Tomorrow
    
    const promotion = new Promotion('PRM123', 'Test Promotion', 'category', startDate.toISOString().split('T')[0], '00:00', endDate.toISOString().split('T')[0], '23:59', 20, 'Shoes');
    return assertTrue(promotion.checkIfActive(), 'checkIfActive should return true for current promotion');
}, 'checkIfActive with current promotion');

runTest(() => {
    const now = new Date();
    const startDate = new Date(now.getTime() + 24 * 60 * 60 * 1000); // Tomorrow
    const endDate = new Date(now.getTime() + 48 * 60 * 60 * 1000);   // Day after tomorrow
    
    const promotion = new Promotion('PRM123', 'Test Promotion', 'category', startDate.toISOString().split('T')[0], '00:00', endDate.toISOString().split('T')[0], '23:59', 20, 'Shoes');
    return assertTrue(!promotion.checkIfActive(), 'checkIfActive should return false for future promotion');
}, 'checkIfActive with future promotion');

runTest(() => {
    const promotion = new Promotion('PRM123', 'Test Promotion', 'category', '2023-01-01', '00:00', '2023-12-31', '23:59', 20, 'Shoes');
    return assertTrue(!promotion.checkIfActive(), 'checkIfActive should return false for past promotion');
}, 'checkIfActive with past promotion');

runTest(() => {
    const promotion = new Promotion('PRM123', 'Test Promotion', 'category', '', '09:00', '2024-12-31', '18:00', 20, 'Shoes');
    return assertTrue(!promotion.checkIfActive(), 'checkIfActive should return false for missing start date');
}, 'checkIfActive with missing start date');

runTest(() => {
    const promotion = new Promotion('PRM123', 'Test Promotion', 'category', '2024-01-01', '09:00', '', '18:00', 20, 'Shoes');
    return assertTrue(!promotion.checkIfActive(), 'checkIfActive should return false for missing end date');
}, 'checkIfActive with missing end date');

// Test isExpired
console.log('\n=== Testing isExpired ===');

runTest(() => {
    const promotion = new Promotion('PRM123', 'Test Promotion', 'category', '2023-01-01', '00:00', '2023-12-31', '23:59', 20, 'Shoes');
    return assertTrue(promotion.isExpired(), 'isExpired should return true for expired promotion');
}, 'isExpired with expired promotion');

runTest(() => {
    const now = new Date();
    const startDate = new Date(now.getTime() - 24 * 60 * 60 * 1000); // Yesterday
    const endDate = new Date(now.getTime() + 24 * 60 * 60 * 1000);   // Tomorrow
    
    const promotion = new Promotion('PRM123', 'Test Promotion', 'category', startDate.toISOString().split('T')[0], '00:00', endDate.toISOString().split('T')[0], '23:59', 20, 'Shoes');
    return assertTrue(!promotion.isExpired(), 'isExpired should return false for active promotion');
}, 'isExpired with active promotion');

runTest(() => {
    const promotion = new Promotion('PRM123', 'Test Promotion', 'category', '2024-01-01', '09:00', '', '18:00', 20, 'Shoes');
    return assertTrue(!promotion.isExpired(), 'isExpired should return false for missing end date');
}, 'isExpired with missing end date');

// Test isPending
console.log('\n=== Testing isPending ===');

runTest(() => {
    const now = new Date();
    const startDate = new Date(now.getTime() + 24 * 60 * 60 * 1000); // Tomorrow
    const endDate = new Date(now.getTime() + 48 * 60 * 60 * 1000);   // Day after tomorrow
    
    const promotion = new Promotion('PRM123', 'Test Promotion', 'category', startDate.toISOString().split('T')[0], '00:00', endDate.toISOString().split('T')[0], '23:59', 20, 'Shoes');
    return assertTrue(promotion.isPending(), 'isPending should return true for future promotion');
}, 'isPending with future promotion');

runTest(() => {
    const now = new Date();
    const startDate = new Date(now.getTime() - 24 * 60 * 60 * 1000); // Yesterday
    const endDate = new Date(now.getTime() + 24 * 60 * 60 * 1000);   // Tomorrow
    
    const promotion = new Promotion('PRM123', 'Test Promotion', 'category', startDate.toISOString().split('T')[0], '00:00', endDate.toISOString().split('T')[0], '23:59', 20, 'Shoes');
    return assertTrue(!promotion.isPending(), 'isPending should return false for active promotion');
}, 'isPending with active promotion');

runTest(() => {
    const promotion = new Promotion('PRM123', 'Test Promotion', 'category', '', '09:00', '2024-12-31', '18:00', 20, 'Shoes');
    return assertTrue(!promotion.isPending(), 'isPending should return false for missing start date');
}, 'isPending with missing start date');

// Test isValid
console.log('\n=== Testing isValid ===');

runTest(() => {
    const promotion = new Promotion('PRM123', 'Test Promotion', 'category', '2024-01-01', '09:00', '2024-12-31', '18:00', 20, 'Shoes');
    const result = promotion.isValid();
    return assertTrue(result.valid, 'Valid promotion should pass validation');
}, 'isValid with valid promotion');

runTest(() => {
    const promotion = new Promotion('', 'Test Promotion', 'category', '2024-01-01', '09:00', '2024-12-31', '18:00', 20, 'Shoes');
    const result = promotion.isValid();
    return assertTrue(!result.valid && result.error === 'Promotion ID must be provided', 'Empty promotion ID should fail validation');
}, 'isValid with empty promotion ID');

runTest(() => {
    const promotion = new Promotion('PRM123', '', 'category', '2024-01-01', '09:00', '2024-12-31', '18:00', 20, 'Shoes');
    const result = promotion.isValid();
    return assertTrue(!result.valid && result.error === 'Promotion name must be a non-empty string', 'Empty name should fail validation');
}, 'isValid with empty name');

runTest(() => {
    const promotion = new Promotion('PRM123', 'Test Promotion', '', '2024-01-01', '09:00', '2024-12-31', '18:00', 20, 'Shoes');
    const result = promotion.isValid();
    return assertTrue(!result.valid && result.error === 'Promotion type must be selected', 'Empty type should fail validation');
}, 'isValid with empty type');

runTest(() => {
    const promotion = new Promotion('PRM123', 'Test Promotion', 'category', '', '09:00', '2024-12-31', '18:00', 20, 'Shoes');
    const result = promotion.isValid();
    return assertTrue(!result.valid && result.error === 'Start date must be provided', 'Empty start date should fail validation');
}, 'isValid with empty start date');

runTest(() => {
    const promotion = new Promotion('PRM123', 'Test Promotion', 'category', '2024-01-01', '09:00', '', '18:00', 20, 'Shoes');
    const result = promotion.isValid();
    return assertTrue(!result.valid && result.error === 'End date must be provided', 'Empty end date should fail validation');
}, 'isValid with empty end date');

runTest(() => {
    const promotion = new Promotion('PRM123', 'Test Promotion', 'category', '2024-01-01', '09:00', '2024-12-31', '18:00', -10, 'Shoes');
    const result = promotion.isValid();
    return assertTrue(!result.valid && result.error === 'Rate must be between 0 and 100', 'Negative rate should fail validation');
}, 'isValid with negative rate');

runTest(() => {
    const promotion = new Promotion('PRM123', 'Test Promotion', 'category', '2024-01-01', '09:00', '2024-12-31', '18:00', 150, 'Shoes');
    const result = promotion.isValid();
    return assertTrue(!result.valid && result.error === 'Rate must be between 0 and 100', 'Rate over 100 should fail validation');
}, 'isValid with rate over 100');

runTest(() => {
    const promotion = new Promotion('PRM123', 'Test Promotion', 'category', '2024-01-01', '09:00', '2024-12-31', '18:00', 'invalid', 'Shoes');
    const result = promotion.isValid();
    return assertTrue(!result.valid && result.error === 'Rate must be a valid number', 'Invalid rate should fail validation');
}, 'isValid with invalid rate');

runTest(() => {
    const promotion = new Promotion('PRM123', 'Test Promotion', 'category', '2024-12-31', '09:00', '2024-01-01', '18:00', 20, 'Shoes');
    const result = promotion.isValid();
    return assertTrue(!result.valid && result.error === 'Start date must be before end date', 'Start date after end date should fail validation');
}, 'isValid with start date after end date');

runTest(() => {
    const promotion = new Promotion('PRM123', 'Test Promotion', 'category', '2024-01-01', '09:00', '2024-12-31', '18:00', 20, '');
    const result = promotion.isValid();
    return assertTrue(!result.valid && result.error === 'Target category must be selected', 'Empty target for category type should fail validation');
}, 'isValid with empty target for category type');

runTest(() => {
    const promotion = new Promotion('PRM123', 'Test Promotion', 'brand', '2024-01-01', '09:00', '2024-12-31', '18:00', 20, '');
    const result = promotion.isValid();
    return assertTrue(!result.valid && result.error === 'Target brand must be selected', 'Empty target for brand type should fail validation');
}, 'isValid with empty target for brand type');

runTest(() => {
    const promotion = new Promotion('PRM123', 'Test Promotion', 'item', '2024-01-01', '09:00', '2024-12-31', '18:00', 20, '');
    const result = promotion.isValid();
    return assertTrue(!result.valid && result.error === 'Target item must be selected', 'Empty target for item type should fail validation');
}, 'isValid with empty target for item type');

runTest(() => {
    const promotion = new Promotion('PRM123', 'Test Promotion', 'all', '2024-01-01', '09:00', '2024-12-31', '18:00', 20, '');
    const result = promotion.isValid();
    return assertTrue(result.valid, 'All type should pass validation without target');
}, 'isValid with all type without target');

// Test toJSON
console.log('\n=== Testing toJSON ===');

runTest(() => {
    const promotion = new Promotion('PRM123', 'Test Promotion', 'category', '2024-01-01', '09:00', '2024-12-31', '18:00', 20, 'Shoes');
    const json = promotion.toJSON();
    const expected = {
        promotionId: 'PRM123',
        name: 'Test Promotion',
        type: 'category',
        start: '2024-01-01',
        startTime: '09:00',
        end: '2024-12-31',
        endTime: '18:00',
        rate: 20,
        target: 'Shoes',
        isActive: false // Will be false for past dates in test environment
    };
    return assertDeepEqual(json, expected, 'toJSON should return correct structure');
}, 'toJSON with complete promotion');

runTest(() => {
    const promotion = new Promotion();
    const json = promotion.toJSON();
    const expected = {
        promotionId: '',
        name: '',
        type: '',
        start: '',
        startTime: '',
        end: '',
        endTime: '',
        rate: 0,
        target: null,
        isActive: false
    };
    return assertDeepEqual(json, expected, 'toJSON should handle default values');
}, 'toJSON with default values');

runTest(() => {
    const promotion = new Promotion('PRM123', 'Test Promotion', 'category', '2024-01-01', '09:00', '2024-12-31', '18:00', '20', 'Shoes');
    const json = promotion.toJSON();
    return assertTrue(typeof json.rate === 'number', 'toJSON should convert rate to number');
}, 'toJSON should convert rate to number');

// Test edge cases and data type handling
console.log('\n=== Testing Edge Cases and Data Type Handling ===');

runTest(() => {
    const promotion = new Promotion('PRM123', 'A'.repeat(1000), 'category', '2024-01-01', '09:00', '2024-12-31', '18:00', 20, 'Shoes');
    const result = promotion.isValid();
    return assertTrue(result.valid, 'Very long name should pass validation');
}, 'isValid with very long name');

runTest(() => {
    const promotion = new Promotion('PRM123', 'Promotion with special chars: !@#$%^&*()', 'category', '2024-01-01', '09:00', '2024-12-31', '18:00', 20, 'Shoes');
    const result = promotion.isValid();
    return assertTrue(result.valid, 'Name with special characters should pass validation');
}, 'isValid with special characters in name');

runTest(() => {
    const promotion = new Promotion('PRM123', 'Test Promotion', 'category', '2024-01-01', '09:00', '2024-12-31', '18:00', 0, 'Shoes');
    const result = promotion.isValid();
    return assertTrue(result.valid, 'Zero rate should pass validation');
}, 'isValid with zero rate');

runTest(() => {
    const promotion = new Promotion('PRM123', 'Test Promotion', 'category', '2024-01-01', '09:00', '2024-12-31', '18:00', 100, 'Shoes');
    const result = promotion.isValid();
    return assertTrue(result.valid, 'Rate of 100 should pass validation');
}, 'isValid with rate of 100');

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