/**
 * Promotion class to discount items
 * JavaScript implementation of the Python Promotion class
 */

// Promotion class - Model for promotion items
class Promotion {
    constructor(
        promotionId = '',
        name = '',
        type = '',
        start = '',
        startTime = '',
        end = '',
        endTime = '',
        rate = 0,
        target = null
    ) {
        this.promotionId = promotionId;
        this.name = name;
        this.type = type;
        this.start = start;
        this.startTime = startTime;
        this.end = end;
        this.endTime = endTime;
        this.rate = rate;
        this.target = target;
        this.isActive = this.checkIfActive();
    }

    // Check if promotion is currently active
    checkIfActive() {
        if (!this.start || !this.end) return false;
        
        const now = new Date();
        const startDateTime = new Date(`${this.start}T${this.startTime || '00:00'}`);
        const endDateTime = new Date(`${this.end}T${this.endTime || '23:59'}`);
        
        // Set time to start of day for date comparison
        const startDate = new Date(startDateTime.getFullYear(), startDateTime.getMonth(), startDateTime.getDate());
        const endDate = new Date(endDateTime.getFullYear(), endDateTime.getMonth(), endDateTime.getDate());
        const currentDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        
        return currentDate >= startDate && currentDate <= endDate;
    }

    // Check if promotion has expired
    isExpired() {
        if (!this.end) return false;
        const now = new Date();
        const endDateTime = new Date(`${this.end}T${this.endTime || '23:59'}`);
        
        // Set time to start of day for date comparison
        const endDate = new Date(endDateTime.getFullYear(), endDateTime.getMonth(), endDateTime.getDate());
        const currentDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        
        return currentDate > endDate;
    }

    // Check if promotion hasn't started yet
    isPending() {
        if (!this.start) return false;
        const now = new Date();
        const startDateTime = new Date(`${this.start}T${this.startTime || '00:00'}`);
        
        // Set time to start of day for date comparison
        const startDate = new Date(startDateTime.getFullYear(), startDateTime.getMonth(), startDateTime.getDate());
        const currentDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        
        return currentDate < startDate;
    }

    // Validate all promotion data
    isValid() {
        // Check if promotion ID is valid
        if (typeof this.promotionId !== 'string' || this.promotionId.trim().length === 0) {
            return { valid: false, error: "Promotion ID must be provided" };
        }
        
        // Check if name is valid
        if (typeof this.name !== 'string' || this.name.trim().length === 0) {
            return { valid: false, error: "Promotion name must be a non-empty string" };
        }
        
        // Check if type is valid
        if (typeof this.type !== 'string' || this.type.trim().length === 0) {
            return { valid: false, error: "Promotion type must be selected" };
        }
        
        // Check if start date is valid
        if (typeof this.start !== 'string' || this.start.trim().length === 0) {
            return { valid: false, error: "Start date must be provided" };
        }
        
        // Check if end date is valid
        if (typeof this.end !== 'string' || this.end.trim().length === 0) {
            return { valid: false, error: "End date must be provided" };
        }
        
        // Check if rate is valid
        const numRate = parseFloat(this.rate);
        if (isNaN(numRate)) {
            return { valid: false, error: "Rate must be a valid number" };
        }
        if (numRate < 0 || numRate > 100) {
            return { valid: false, error: "Rate must be between 0 and 100" };
        }
        
        // Check if start date is before end date
        const startDate = new Date(this.start);
        const endDate = new Date(this.end);
        if (startDate >= endDate) {
            return { valid: false, error: "Start date must be before end date" };
        }
        
        // Check if target is required for specific types
        if (this.type !== 'all' && (!this.target || this.target.trim().length === 0)) {
            return { valid: false, error: `Target ${this.type} must be selected` };
        }
        
        return { valid: true };
    }

    // Convert to JSON format for storage
    toJSON() {
        return {
            promotionId: this.promotionId,
            name: this.name,
            type: this.type,
            start: this.start,
            startTime: this.startTime,
            end: this.end,
            endTime: this.endTime,
            rate: parseFloat(this.rate),
            target: this.target,
            isActive: this.isActive
        };
    }
}

// Export for Node.js
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Promotion;
}
