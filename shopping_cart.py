from decimal import Decimal, InvalidOperation
from item import Item

'''Shopping Cart class for containing customer items'''

class ShoppingCart():

    _id_count = 0
    def __init__(self):
        #self._user_id = user_id
        ShoppingCart._id_count += 1 # increment instance of each obj
        self._id_count = ShoppingCart._id_count
        self._items = []

    def add_item(self, item):
        """appends item to cart"""
        self.items.append(item)

    def remove_item(self, item):
        """removes item to cart"""
        self.items.remove(item)

    def get_total_cost(self):
        """gets cost of cart"""

        return sum(item.price for item in self.items)
    
    @property
    def items(self):
        return self._items