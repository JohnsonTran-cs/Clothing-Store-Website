class Payment {
    processPayment(paymentInfo) {
        // Print card details (for demonstration only; never do this in production)
        console.log('Processing payment:');
        console.log('Card Number:', paymentInfo.cardNumber);
        console.log('Expiry:', paymentInfo.expiry);
        console.log('CVV:', paymentInfo.cvv);
        return true;
    }
}

module.exports = Payment;
