'''Order History class for viewing all orders'''

class OrderHistory():
    _id_count = 0
    def __init__(self):
        OrderHistory._id_count += 1
        self._id_count = OrderHistory._id_count
        self._orders = {}

    def add_order(self, order):
        self.orders[order.order_id] = order

    def view_history(self):
        if not self.orders:
            print("No orders available.")
            return
        for order_id, order in self.orders.items():
            print("*" * 30)
            print(f"Order ID: {order_id}")
            print(f"User: {order._user.name}")
            print(f"Items: {[item.name for item in order._cart.items]}")
            print(f"Total: {order._total}")
            print(f"Shipping Method: {order._shipping.shipping_method}")
            print(f"Status: {order._shipping.status}")
            print(f"Order Date: {order._order_date}")

    def view_order(self, order_id):
        order = self.orders.get(order_id)
        if order:
            print(f"Order ID: {order_id}")
            print(f"User: {order._user.name}")
            print(f"Items: {[item.name for item in order._cart.items]}")
            print(f"Total: {order._total}")
            print(f"Shipping Method: {order._shipping.shipping_method}")
            print(f"Status: {order._shipping.status}")
            print(f"Order Date: {order._order_date}")
        else:
            print("Order not found.")
