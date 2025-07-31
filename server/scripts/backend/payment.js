class Payment {
    luhnAlgorithm(cardNumber) {
        const cleanNumber = cardNumber.replace(/\s+/g, '').replace(/-/g, '');
        if (!/^\d{13,19}$/.test(cleanNumber)) {
            return false;
        }
        
        let sum = 0;
        let isEven = false;
        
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
        
        return sum % 10 === 0;
    }

    validatePaymentInfo(paymentInfo) {
        const { cardNumber, expiry, cvv, nameOnCard } = paymentInfo;
        
        if (!cardNumber || !expiry || !cvv || !nameOnCard) {
            return {
                success: false,
                message: 'All payment fields are required'
            };
        }
        
        const cleanCardNumber = cardNumber.replace(/\s+/g, '').replace(/-/g, '');
        if (!/^\d{13,19}$/.test(cleanCardNumber)) {
            return {
                success: false,
                message: 'Invalid card number format'
            };
        }
        
        if (!/^\d{2}\/\d{2}$/.test(expiry)) {
            return {
                success: false,
                message: 'Invalid expiry date format (use MM/YY)'
            };
        }
        
        if (!/^\d{3,4}$/.test(cvv)) {
            return {
                success: false,
                message: 'Invalid CVV (must be 3-4 digits)'
            };
        }
        
        if (nameOnCard.trim().length < 2) {
            return {
                success: false,
                message: 'Name on card is required'
            };
        }
        
        const passesLuhn = this.luhnAlgorithm(cardNumber);
        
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
        const validation = this.validatePaymentInfo(paymentInfo);
        
        if (!validation.success) {
            console.log('Payment validation failed:', validation.message);
            return {
                success: false,
                message: validation.message
            };
        }
        
        console.log('Processing payment (test card):');
        console.log('Card Number:', paymentInfo.cardNumber);
        console.log('Expiry:', paymentInfo.expiry);
        console.log('CVV:', paymentInfo.cvv);
        console.log('Name on Card:', paymentInfo.nameOnCard);
        
        return {
            success: true,
            message: 'Payment processed successfully (test transaction)',
            transactionId: 'TXN-' + Date.now()
        };
    }
}

module.exports = Payment;
