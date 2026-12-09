import { useParams } from "react-router-dom";
import OrderMeal from "../components/OrderMeal";
import "../assets/scss/checkout.css";
import "../assets/scss/OrderDetail.css";
import useAPI from "../redux/Hooks/useAPI.tsx";
import type {Order} from "../redux/slices/orderSlice.tsx";
import { useNavigate } from "react-router-dom";
import {API_URL} from "../config/api.ts";
function OrderDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { loading, data, error } = useAPI(
        id ? `${API_URL}/orders/${id}` : ""
    );
    const order = data as Order | null;
    if (loading) {
        return <p>Loading order...</p>;
    }

    if (error) {
        return <p>Failed to load order.</p>;
    }

    if (!order) {
        return <p>Order not found.</p>;
    }

    if (!order) {
        return (
            <div className="main_container">
                <h2>Không tìm thấy đơn hàng.</h2>
            </div>
        );
    }
    const handleRemoveOrder = async () => {
        if (order.status !== "Pending") {
            return;
        }

        const confirmDelete = window.confirm(
            "Are you sure you want to cancel this order?"
        );
        if (!confirmDelete) {
            return;
        }
        try {
            const response = await fetch(
                `${API_URL}/orders/${order.id}`,
                {
                    method: "DELETE"
                }
            );
            if (!response.ok) {
                throw new Error("Failed to remove order");
            }
            alert("Order cancelled!");
            navigate("/profile");
        } catch (error) {
            alert("Failed to cancel order.");
            console.error(error);
        }
    };
    return (
        <div className="main_container">
            <br />

            <div className="titlebox">
                <h1 className="cart__title">Chi tiết đơn hàng</h1>
            </div>

            <div className="checkout">
                <div className="checkout__left">
                    <section className="checkout__section">
                        <h2>Ghi chú thêm</h2>
                        <p className="checkout__description">
                            Ghi chú cho đầu bếp
                        </p>

                        <div className="order-detail__readonly checkout__note">
                            {order.note || "Không có ghi chú."}
                        </div>
                    </section>

                    <section className="checkout__section">
                        <h2>Thông tin giao hàng</h2>

                        <div className="checkout__fields">

                            <div className="checkout__field">
                                <label>Tên người nhận</label>
                                <p className="order-detail__value">
                                    {order.customer.name}
                                </p>
                            </div>

                            <div className="checkout__field">
                                <label>Số điện thoại</label>
                                <p className="order-detail__value">
                                    {order.customer.phone}
                                </p>
                            </div>

                            <div className="checkout__field">
                                <label>Địa chỉ</label>
                                <p className="order-detail__value">
                                    {order.customer.address}
                                </p>
                            </div>

                            <div className="checkout__field">
                                <label>Ngày giao</label>
                                <p className="order-detail__value">
                                    {order.deliveryDate === "Today"
                                        ? "Hôm nay"
                                        : "Trưa mai"}
                                </p>
                            </div>

                        </div>
                    </section>
                </div>

                <aside className="checkout__right">

                    <section className="checkout__section">
                        <h2>Tóm tắt đơn hàng</h2>

                        <div className="order-detail__items">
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
                    </section>

                    <section className="checkout__section">
                        <h2>Phương thức thanh toán</h2>

                        <p className="order-detail__value">
                            {order.paymentMethod === "COD"
                                ? "Tiền mặt (COD)"
                                : "Chuyển khoản ngân hàng"}
                        </p>
                    </section>

                    <section className="checkout__static-info">
                        <h3>Thông tin đơn hàng</h3>

                        <p>
                            Mã đơn hàng: #{order.id}
                        </p>

                        <p>
                            Trạng thái: {order.status}
                        </p>

                        <p>
                            Ngày đặt:{" "}
                            {new Date(order.createdAt).toLocaleString("vi-VN")}
                        </p>
                    </section>
                    {order.status === "Pending" && (
                        <button
                            className="order-detail__cancel-btn"
                            onClick={handleRemoveOrder}
                        >
                            Cancel Order
                        </button>
                    )}
                </aside>
            </div>
        </div>
    );
}

export default OrderDetail;
