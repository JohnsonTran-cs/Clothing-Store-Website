from decimal import Decimal, InvalidOperation
from datetime import datetime

'''Promotion class to discount items'''

class Promotion():

    def __init__(self, start, end, rate = 0, category = None, brand = None, item = None):

         # rate 20% = 0.20, 
         # discount rate is 1 - 0.20 = 0.80
         # item discounted to: original item price * 0.80
        self._discount_rate = 1 - rate   
        self._start = start
        self._end = end
        self._category = category
        self._brand = brand
        self._item = item

    def apply_to_item(self):
        """Applies discount to item"""
        if self._item:
            old_price = self._item.price
            self._item.price = self._item.price * self._discount_rate
            return old_price
        return 0
    
    def apply_to_brand(self):
        """Applies discount to brand"""
        '''
        if self._brand:
            brand_items = list(item_container.search(brand))
            old_prices = []
            for item in brand_items:
                old_price = item.price
                item.price = item.price * self._discount_rate
                old_prices.append(old_prices)
        '''
        return 0
    
    def apply_to_category(self):
        """Applies discount to category"""
        '''
        if self._category:
            category_items = list(item_container.search(category))
            old_prices = []
            for item in category_items:
                old_price = item.price
                item.price = item.price * self._discount_rate
                old_prices.append(old_prices)
        '''
        return 0
    
    def apply_to_all(self):
        """Applies discount to all"""
        '''
        if self._category:
            all_items = list(item_container)
            old_prices = []
            for item in all_items:
                old_price = item.price
                item.price = item.price * self._discount_rate
                old_prices.append(old_prices)
        '''
        return 0