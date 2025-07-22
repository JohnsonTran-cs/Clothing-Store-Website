from decimal import Decimal, InvalidOperation
from datetime import datetime

'''Payment class to process payments'''

class Payment():
    _id_count = 0
    def __init__(self, order_id, card_num, cvv, exp, name, total):
        Payment._id_count += 1
        self._id_count = Payment._id_count
        self._order_id = order_id
        self._card_num = card_num
        self._cvv = cvv
        self._exp = exp
        self._name = name
        self._total = total

    def check_valid_payment(self):
        """Checks if payment information is valid."""
        # Check card number: must be 16 digits
        if not (self._card_num.isdigit() and len(self._card_num) == 16):
            return False
        # Check CVV: must be 3 digits
        if not (self._cvv.isdigit() and len(self._cvv) == 3):
            return False
        # Check expiration date: format MM/YY and not expired
        try:
            exp_month, exp_year = self._exp.split('/')
            exp_month = int(exp_month)
            exp_year = int("20" + exp_year) if len(exp_year) == 2 else int(exp_year)
            # Last day of the expiration month
            exp_date = datetime(exp_year, exp_month, 1)
            today = datetime.today().replace(day=1)
            if exp_date < today:
                return False
        except (ValueError, IndexError):
            return False
        return True

    def refund(self):
        pass

    def process_payment(self):
        pass

    @property
    def _id_count(self):
        return self._id_count
    