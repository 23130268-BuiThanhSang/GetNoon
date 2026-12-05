import { useAppSelector } from "../redux/Hooks/hooks.tsx";
import OrderMeal from "../components/OrderMeal";
import '../assets/scss/OrderHistory.css';
function OrderHistory() {
    const orders = useAppSelector((state) => state.orders.items);

    if (orders.length === 0) {
        return (
            <div>
                <p>Chưa đặt hàng.</p>
            </div>
        );
    }

    return (
        <div className="order-history">
            {orders.map((order) => (
                <div className="order-history__order" key={order.id}>
                    <div className="order-history__header">
                        <div>
                            <h2>Đơn hàng mã #{order.id}</h2>
                            <p>
                                {new Date(order.createdAt).toLocaleString()}
                            </p>
                        </div>

                        <span>{order.status}</span>
                    </div>

                    <div className="order-history__items">
                        {order.items.map((item, index) => (
                            <OrderMeal
                                key={index}
                                name={item.name}
                                image={item.image}
                                price={item.price}
                                quantity={item.quantity}
                                size={item.size}
                                topping={item.topping}
                            />
                        ))}
                    </div>

                    <div className="order-history__total">
                        <span>Tổng tiền</span>
                        <strong>
                            {order.total.toLocaleString("vi-VN")} VND
                        </strong>
                    </div>
                </div>
            ))}
        </div>
    );
}

export default OrderHistory;
