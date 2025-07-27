/**
 * Payment class to process payments
 * JavaScript implementation of the Python Payment class
 */

class Payment {
    static _idCount = 0;

    constructor(orderId, cardNum, cvv, exp, name, total) {
        Payment._idCount += 1;
        this._idCount = Payment._idCount;
        this._orderId = orderId;
        this._cardNum = cardNum;
        this._cvv = cvv;
        this._exp = exp;
        this._name = name;
        this._total = total;
    }

    /**
     * Checks if payment information is valid
     * @returns {boolean} - True if payment is valid, false otherwise
     */
    checkValidPayment() {
        // Check card number: must be 16 digits
        const cardNumStr = this._cardNum.toString();
        if (!(/^\d{16}$/.test(cardNumStr))) {
            console.log("Invalid card number: must be 16 digits");
            return false;
        }

        // Check CVV: must be 3 digits
        const cvvStr = this._cvv.toString();
        if (!(/^\d{3}$/.test(cvvStr))) {
            console.log("Invalid CVV: must be 3 digits");
            return false;
        }

        // Check expiration date: format MM/YY and not expired
        try {
            const [expMonth, expYear] = this._exp.split('/');
            const month = parseInt(expMonth);
            const year = parseInt(expYear);

            // Validate month
            if (month < 1 || month > 12) {
                console.log("Invalid expiration month");
                return false;
            }

            // Convert 2-digit year to 4-digit year
            const fullYear = expYear.length === 2 ? 2000 + year : year;

            // Create expiration date (last day of the month)
            const expDate = new Date(fullYear, month, 0); // Last day of the month
            const today = new Date();

            // Check if card is expired
            if (expDate < today) {
                console.log("Card has expired");
                return false;
            }

        } catch (error) {
            console.log("Invalid expiration date format");
            return false;
        }

        return true;
    }

    /**
     * Process the payment
     * @returns {boolean} - True if payment processed successfully
     */
    processPayment() {
        if (!this.checkValidPayment()) {
            console.log("Payment validation failed");
            return false;
        }

        console.log(`Processing payment for order ${this._orderId}...`);
        console.log(`Amount: $${this._total.toFixed(2)}`);
        console.log(`Card: ****${this._cardNum.toString().slice(-4)}`);
        console.log(`Name: ${this._name}`);
        console.log(`Expiration: ${this._exp}`);

        // Simulate payment processing
        console.log("Payment processed successfully");
        return true;
    }

    /**
     * Process a refund
     * @param {number} amount - Amount to refund (defaults to full amount)
     * @returns {boolean} - True if refund processed successfully
     */
    refund(amount = null) {
        const refundAmount = amount || this._total;
        
        if (refundAmount > this._total) {
            console.log("Refund amount cannot exceed original payment amount");
            return false;
        }

        console.log(`Processing refund for order ${this._orderId}...`);
        console.log(`Refund amount: $${refundAmount.toFixed(2)}`);
        console.log(`Card: ****${this._cardNum.toString().slice(-4)}`);
        console.log("Refund processed successfully");
        
        return true;
    }

    /**
     * Get payment ID
     * @returns {number} - The payment ID
     */
    get idCount() {
        return this._idCount;
    }

    /**
     * Get order ID
     * @returns {number} - The order ID
     */
    get orderId() {
        return this._orderId;
    }

    /**
     * Get card number (masked)
     * @returns {string} - Masked card number
     */
    get cardNum() {
        const cardStr = this._cardNum.toString();
        return `****${cardStr.slice(-4)}`;
    }

    /**
     * Get CVV (masked)
     * @returns {string} - Masked CVV
     */
    get cvv() {
        return "***";
    }

    /**
     * Get expiration date
     * @returns {string} - The expiration date
     */
    get exp() {
        return this._exp;
    }

    /**
     * Get cardholder name
     * @returns {string} - The cardholder name
     */
    get name() {
        return this._name;
    }

    /**
     * Get payment total
     * @returns {number} - The payment total
     */
    get total() {
        return this._total;
    }

    /**
     * Get payment details
     * @returns {Object} - Payment details object
     */
    getPaymentDetails() {
        return {
            paymentId: this._idCount,
            orderId: this._orderId,
            cardLastFour: this._cardNum.toString().slice(-4),
            name: this._name,
            total: this._total,
            expiration: this._exp,
            isValid: this.checkValidPayment()
        };
    }

    /**
     * Validate card number using Luhn algorithm
     * @param {string|number} cardNumber - The card number to validate
     * @returns {boolean} - True if card number is valid
     */
    static validateCardNumber(cardNumber) {
        const cardStr = cardNumber.toString().replace(/\s/g, '');
        
        if (!/^\d{13,19}$/.test(cardStr)) {
            return false;
        }

        // Luhn algorithm
        let sum = 0;
        let isEven = false;

        for (let i = cardStr.length - 1; i >= 0; i--) {
            let digit = parseInt(cardStr[i]);

            if (isEven) {
                digit *= 2;
                if (digit > 9) {
                    digit -= 9;
                }
            }

            sum += digit;
            isEven = !isEven;
        }

        return sum % 10 === 0;
    }

    /**
     * Get card type based on card number
     * @param {string|number} cardNumber - The card number
     * @returns {string} - The card type
     */
    static getCardType(cardNumber) {
        const cardStr = cardNumber.toString().replace(/\s/g, '');
        
        // Visa
        if (/^4/.test(cardStr)) {
            return 'Visa';
        }
        // Mastercard
        if (/^5[1-5]/.test(cardStr)) {
            return 'Mastercard';
        }
        // American Express
        if (/^3[47]/.test(cardStr)) {
            return 'American Express';
        }
        // Discover
        if (/^6(?:011|5)/.test(cardStr)) {
            return 'Discover';
        }
        
        return 'Unknown';
    }

    /**
     * Format card number with spaces
     * @param {string|number} cardNumber - The card number
     * @returns {string} - Formatted card number
     */
    static formatCardNumber(cardNumber) {
        const cardStr = cardNumber.toString().replace(/\s/g, '');
        const groups = cardStr.match(/.{1,4}/g);
        return groups ? groups.join(' ') : cardStr;
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Payment;
} 