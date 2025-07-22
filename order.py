from decimal import Decimal, InvalidOperation
from datetime import datetime
from shipping import Shipping
from payment import Payment
from customer import Customer

'''Order class to handle order interactions'''

class Order():
    _id_count = 0
    def __init__(self, cart, user, method):
        Order._id_count += 1
        self._id_count = Order._id_count
        self._cart = cart 
        self._user = user
        self._order_date = datetime.today()
        self._shipping = Shipping(method)
        self._total = 0

    def place_order(self):
        """Places order for items in Cart"""
        payment = Payment(self._id_count, 
                          card_num=102030405060708, 
                          cvv=123, 
                          exp="01/12", 
                          name="John Doe", 
                          total = self._total) #insert dummy data
        payment.check_valid_payment
        payment.process_payment
        self._shipping.date_placed = self._order_date

    def cancel_order(self):
        self._shipping.status = "canceled"

    def track_order(self):
        return self._shipping.status
    
    def view_order(self):
        return list(self._cart.items)
        # Display page?

    def send_email(self):
        print(self._user.email)
        print(list(self._cart.items))

    @property
    def order_id(self):
        return self._id_count