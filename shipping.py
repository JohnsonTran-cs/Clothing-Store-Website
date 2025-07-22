from decimal import Decimal, InvalidOperation

'''Shipping class for shipping'''

class Shipping():
    _id_count = 0
    def __init__(self, method = "general", ship_date=None):
        self.shipping_method = method
        Shipping._id_count += 1
        self._id_count = Shipping._id_count
        self._cost = 0
        self._date_placed = ship_date
        self._status = "processing"  # Initial status

    def calculate_cost(self):
        """Calculates shipping cost based on method"""
        shipping_rates = {
            "general": Decimal("5.00"),
            "express": Decimal("10.00"),
            "overnight": Decimal("20.00")
        }
        # Use default cost if method is unknown
        self._cost = shipping_rates.get(self.shipping_method, Decimal("5.00"))

    def check_status(self, date_today):
        """Updates shipping status based on how many days have passed since ship_date."""
        # Do nothing is shipping date isn't given
        if self.status is None:
            return  # Do nothing
        if self.status is "canceled":
            return  # Do nothing
        days_passed = (date_today.date() - self.ship_date.date()).days
        if days_passed >= 2:
            self.status = "arrived"
        elif days_passed >= 1:
            self.status = "shipped"
        else:
            self.status = "processing"
        return self.status

    @property
    def cost(self):
        return self._cost
    
    @property
    def _id_count(self):
        return self._id_count
    
    @property
    def date_placed(self):
        return self._date_placed

    @date_placed.setter
    def date_placed(self, date_placed):
        self._date_placed = date_placed

    @property
    def status(self):
        return self._status
    
    @status.setter
    def status(self, status):
        self._status = status