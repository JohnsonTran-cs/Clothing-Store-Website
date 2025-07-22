from shopping_cart import ShoppingCart
from order import Order
from item import Item
from order_history import OrderHistory

class Customer:
    _user_id_counter = 0

    def __init__(self, first_name, last_name, address, email, password):
        Customer._user_id_counter += 1
        self.user_id = Customer._user_id_counter
        self.first_name = first_name
        self.last_name = last_name
        self.address = address
        self.email = email
        self._password = password
        self.cart = ShoppingCart()
        self.order_history = OrderHistory()
        self.logged_in = False

    def search_item(self, item):
        """Find item"""
        print(f"Searching for item: {item.name}")
        return item

    def add_to_cart(self, item):
        """Add item to user cart"""
        self.cart.add_item(item)
        print(f"Added {item.name} to cart.")

    def checkout(self, shipping_method="general"):
        """Checkout cart"""
        if not self.logged_in:
            print("Not logged in")
            print("Do not save order")
            return
        if not self.cart.items:
            print("Cart is empty.")
            return
        order = Order(self.cart, self, method=shipping_method)
        order.place_order()
        self.order_history.add_order(order)
        self.cart = ShoppingCart()
        print("Order placed successfully.")

    def login(self, email, password):
        """Login saved user"""
        if self.email == email and self._password == password:
            self.logged_in = True
            print("Login successful.")
            return True
        else:
            print("Invalid email or password.")
            return False

    def logout(self):
        """Logout user"""
        self.logged_in = False
        print("Logged out.")
    
    def signup(self):
        pass

    # takes in multiple arguments
    def update_info(self, **kwargs):
        """updates user info"""
        for key, value in kwargs.items():
            # check if attribute exists
            if hasattr(self, key):
                # sets attribute
                setattr(self, key, value)
                print(f"{key} updated to {value}")
            else:
                print(f"Invalid attribute: {key}")

    def delete_account(self):
        """delete user account"""
        self.logged_in = False
        self.email = None
        self._password = None
        self.order_history = OrderHistory()
        self.cart = None
        # remove from customer container
        print("Account deleted.")
