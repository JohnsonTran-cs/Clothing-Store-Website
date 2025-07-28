class Account {
    constructor(firstName, lastName, email, password) {
        this.firstName = firstName;
        this.lastName = lastName;
        this.email = email;
        this.password = password;
        this.paymentInfo = {
            cardNumber: "",
            pin: "",
            nameOnCard: ""
        };
        this.shippingAddress = {
            street: "",
            city: "",
            state: "",
            zip: "",
            country: ""
        };
        this.billingAddress = {
            street: "",
            city: "",
            state: "",
            zip: "",
            country: ""
        };
        this.cart = [];
        this.orders = [];
    }

    isValid() {
        if (!this.firstName || this.firstName.trim().length === 0) {
            return { valid: false, error: "First name is required" };
        }
        if (!this.lastName || this.lastName.trim().length === 0) {
            return { valid: false, error: "Last name is required" };
        }
        if (!this.email || !this.email.includes('@')) {
            return { valid: false, error: "Valid email is required" };
        }
        if (!this.password || this.password.length < 6) {
            return { valid: false, error: "Password must be at least 6 characters" };
        }
        return { valid: true };
    }

    toJSON() {
        return {
            firstName: this.firstName,
            lastName: this.lastName,
            email: this.email,
            password: this.password,
            paymentInfo: this.paymentInfo,
            shippingAddress: this.shippingAddress,
            billingAddress: this.billingAddress,
            cart: this.cart,
            orders: this.orders
        };
    }
}

module.exports = Account;
