class Payment {
    /**
     * Implements the Luhn algorithm to validate credit card numbers
     * @param {string} cardNumber - The card number to validate
     * @returns {boolean} - True if the card number passes Luhn algorithm, false otherwise
     */
    luhnAlgorithm(cardNumber) {
        // Remove any spaces or dashes from the card number
        const cleanNumber = cardNumber.replace(/\s+/g, '').replace(/-/g, '');
        
        // Check if the number is numeric and has at least 13 digits
        if (!/^\d{13,19}$/.test(cleanNumber)) {
            return false;
        }
        
        let sum = 0;
        let isEven = false;
        
        // Process from right to left
        for (let i = cleanNumber.length - 1; i >= 0; i--) {
            let digit = parseInt(cleanNumber[i]);
            
            if (isEven) {
                digit *= 2;
                if (digit > 9) {
                    digit = digit - 9;
                }
            }
            
            sum += digit;
            isEven = !isEven;
        }
        
        // Card number is valid if sum is divisible by 10
        return sum % 10 === 0;
    }

    /**
     * Validates payment information
     * @param {Object} paymentInfo - Payment information object
     * @returns {Object} - Validation result with success status and message
     */
    validatePaymentInfo(paymentInfo) {
        const { cardNumber, expiry, cvv, nameOnCard } = paymentInfo;
        
        // Check if all required fields are present
        if (!cardNumber || !expiry || !cvv || !nameOnCard) {
            return {
                success: false,
                message: 'All payment fields are required'
            };
        }
        
        // Validate card number format (basic check)
        const cleanCardNumber = cardNumber.replace(/\s+/g, '').replace(/-/g, '');
        if (!/^\d{13,19}$/.test(cleanCardNumber)) {
            return {
                success: false,
                message: 'Invalid card number format'
            };
        }
        
        // Validate expiry date format (MM/YY)
        if (!/^\d{2}\/\d{2}$/.test(expiry)) {
            return {
                success: false,
                message: 'Invalid expiry date format (use MM/YY)'
            };
        }
        
        // Validate CVV (3-4 digits)
        if (!/^\d{3,4}$/.test(cvv)) {
            return {
                success: false,
                message: 'Invalid CVV (must be 3-4 digits)'
            };
        }
        
        // Validate name on card
        if (nameOnCard.trim().length < 2) {
            return {
                success: false,
                message: 'Name on card is required'
            };
        }
        
        // Check if card number passes Luhn algorithm
        const passesLuhn = this.luhnAlgorithm(cardNumber);
        
        // For this project, we only accept cards that FAIL the Luhn algorithm
        // This prevents collection of real credit card data
        if (passesLuhn) {
            return {
                success: false,
                message: 'This appears to be a real credit card number. For this project, please use a test card number that does not pass validation.'
            };
        }
        
        return {
            success: true,
            message: 'Payment information validated successfully (test card)'
        };
    }

    processPayment(paymentInfo) {
        // First validate the payment information
        const validation = this.validatePaymentInfo(paymentInfo);
        
        if (!validation.success) {
            console.log('Payment validation failed:', validation.message);
            return {
                success: false,
                message: validation.message
            };
        }
        
        // Print card details (for demonstration only; never do this in production)
        console.log('Processing payment (test card):');
        console.log('Card Number:', paymentInfo.cardNumber);
        console.log('Expiry:', paymentInfo.expiry);
        console.log('CVV:', paymentInfo.cvv);
        console.log('Name on Card:', paymentInfo.nameOnCard);
        
        // Simulate payment processing
        return {
            success: true,
            message: 'Payment processed successfully (test transaction)',
            transactionId: 'TXN-' + Date.now()
        };
    }
}

module.exports = Payment;
