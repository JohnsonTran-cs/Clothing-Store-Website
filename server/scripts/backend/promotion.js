            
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

    checkIfActive() {
        if (!this.start || !this.end) return false;
        
        const now = new Date();
        const startDateTime = new Date(`${this.start}T${this.startTime || '00:00'}`);
        const endDateTime = new Date(`${this.end}T${this.endTime || '23:59'}`);
        
        const startDate = new Date(startDateTime.getFullYear(), startDateTime.getMonth(), startDateTime.getDate());
        const endDate = new Date(endDateTime.getFullYear(), endDateTime.getMonth(), endDateTime.getDate());
        const currentDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        
        return currentDate >= startDate && currentDate <= endDate;
    }

    isExpired() {
        if (!this.end) return false;
        const now = new Date();
        const endDateTime = new Date(`${this.end}T${this.endTime || '23:59'}`);
        
        const endDate = new Date(endDateTime.getFullYear(), endDateTime.getMonth(), endDateTime.getDate());
        const currentDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        
        return currentDate > endDate;
    }

    isPending() {
        if (!this.start) return false;
        const now = new Date();
        const startDateTime = new Date(`${this.start}T${this.startTime || '00:00'}`);
        
        const startDate = new Date(startDateTime.getFullYear(), startDateTime.getMonth(), startDateTime.getDate());
        const currentDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        
        return currentDate < startDate;
    }

    isValid() {
        if (typeof this.promotionId !== 'string' || this.promotionId.trim().length === 0) {
            return { valid: false, error: "Promotion ID must be provided" };
        }
        
        if (typeof this.name !== 'string' || this.name.trim().length === 0) {
            return { valid: false, error: "Promotion name must be a non-empty string" };
        }
        
        if (typeof this.type !== 'string' || this.type.trim().length === 0) {
            return { valid: false, error: "Promotion type must be selected" };
        }
        
        if (typeof this.start !== 'string' || this.start.trim().length === 0) {
            return { valid: false, error: "Start date must be provided" };
        }

        if (typeof this.end !== 'string' || this.end.trim().length === 0) {
            return { valid: false, error: "End date must be provided" };
        }
        
        const numRate = parseFloat(this.rate);
        if (isNaN(numRate)) {
            return { valid: false, error: "Rate must be a valid number" };
        }
        if (numRate < 0 || numRate > 100) {
            return { valid: false, error: "Rate must be between 0 and 100" };
        }
        
        const startDate = new Date(this.start);
        const endDate = new Date(this.end);
        if (startDate >= endDate) {
            return { valid: false, error: "Start date must be before end date" };
        }
        
        if (this.type !== 'all' && (!this.target || this.target.trim().length === 0)) {
            return { valid: false, error: `Target ${this.type} must be selected` };
        }
        
        return { valid: true };
    }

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

if (typeof module !== 'undefined' && module.exports) {
    module.exports = Promotion;
}
