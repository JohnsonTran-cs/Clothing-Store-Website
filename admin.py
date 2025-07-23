from decimal import Decimal, InvalidOperation
from datetime import datetime
from customer import Customer
from item import Item
from promotion import Promotion
'''Admin class to edit items and promotions'''

class Admin(Customer):

    _id_count = 0
    def __init__(self, first_name, last_name, address, email, password):
        Admin._id_count += 1
        self._id_count = Admin._id_count
        super.__init__(first_name, last_name, address, email, password)

    def add_item(self, item):
        """Add item to container"""
        # add item to container
        pass

    def remove_item(self, item):
        """Remove item to container"""
        # remove item from container
        pass
    
    def update_promo(self, 
                     promo_type, 
                     start, 
                     end, 
                     rate = 0, 
                     category = None, 
                     brand = None, 
                     item = None):
        """Update item(s) promotion"""
        item_promo = Promotion(start, end, rate, category, brand, item)
        if promo_type == 'item':
            item_promo.apply_to_item()
        elif promo_type == 'category':
            item_promo.apply_to_category()
        elif promo_type == 'brand':
            item_promo.apply_to_brand()
        elif promo_type == 'all':
            item_promo.apply_to_all()