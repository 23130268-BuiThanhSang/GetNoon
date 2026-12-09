import OrderMeal from "../components/OrderMeal";
import "../assets/scss/OrderHistory.css";
import { Link } from "react-router-dom";
import type { Order } from "../redux/slices/orderSlice";
import useAPI from "../redux/Hooks/useAPI.tsx";
import {API_URL} from "../config/api.ts";

function OrderHistory() {
    const currentUser = JSON.parse(
        localStorage.getItem("currentUser") || "null"
    );

    const { loading, data, error } = useAPI(
        currentUser
            ? `${API_URL}/orders?userId=${encodeURIComponent(currentUser.id)}`
            : ""
    );

    const orders = (data ?? []) as Order[];

    if (!currentUser) {
        return <p>Please log in to view your orders.</p>;
    }

    if (loading) {
        return <p>Loading orders...</p>;
    }

    if (error) {
        return <p>Failed to load orders.</p>;
    }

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
                <Link
                    to={`/orders/${order.id}`}
                    className="order-history__order"
                    key={order.id}
                >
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
                </Link>
            ))}
        </div>
    );
}

export default OrderHistory;