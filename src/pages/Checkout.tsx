import { useState } from "react";
import CartItemSummary from "../components/CartItemSummary";
import "../assets/scss/checkout.css";
import { useAppSelector } from "../redux/Hooks/hooks";
import { useAppDispatch } from "../redux/Hooks/hooks";
import {
    addOrder,
    saveOrder,
    removeOrder
} from "../redux/slices/orderSlice";
import { clearSelectedItems } from "../redux/slices/cartSlice";
import { useNavigate } from "react-router-dom";
function Checkout() {
    const [note, setNote] = useState("");
    const [paymentMethod, setPaymentMethod] = useState("COD");
    const [customerName, setCustomerName] = useState("");
    const [phone, setPhone] = useState("");
    const [address, setAddress] = useState("");
    const [deliveryDate, setDeliveryDate] = useState("Today");
    const selectedItems = useAppSelector((state) =>
        state.cart.items.filter((item) => item.selected)
    );
    const orderItems = selectedItems.map((item) => {
        const sizePrice = item.size?.extra ?? 0;

        const toppingPrice = item.topping.reduce(
            (total, topping) => total + topping.price,
            0
        );

        return {
            mealId: item.meal.id,
            name: item.meal.name,
            image: item.meal.image,
            price: item.meal.price + sizePrice + toppingPrice,
            quantity: item.quantity,
            size: item.size,
            topping: item.topping
        };
    });
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const handleConfirmOrder = async () => {
        if (selectedItems.length === 0) {
            alert("Your cart is empty!");
            return;
        }
        if (!customerName.trim() || !phone.trim() || !address.trim()) {
            alert("Please fill in all delivery information!");
            return;
        }
        const currentUser = JSON.parse(
            localStorage.getItem("currentUser") || "null"
        );
        if (!currentUser) {
            alert("Please log in first!");
            navigate("/login");
            return;
        }
        const orderAction = dispatch(addOrder({
            userId: currentUser.id,
            items: orderItems,
            customer: {
                name: customerName.trim(),
                phone: phone.trim(),
                address: address.trim()
            },
            deliveryDate,
            note,
            paymentMethod
        }));
        const newOrder = orderAction.payload;
        try {
            await dispatch(saveOrder(newOrder)).unwrap();
            dispatch(clearSelectedItems());
            navigate("/profile");
        } catch (error) {
            dispatch(removeOrder(newOrder.id));
            alert("Failed to place order. Please try again.");
            console.error(error);
        }
    };
    return (
        <div className="main_container">
            <br/>
            <div className= "titlebox">
                <h1 className="cart__title">Thanh Toán</h1>
            </div>
        <div className="checkout">
            <div className="checkout__left">

                <section className="checkout__section">
                    <h2>Ghi chú thêm</h2>
                    <p className="checkout__description">
                        Ghi chú cho đầu bếp
                    </p>

                    <textarea
                        className="checkout__note"
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        placeholder="..."
                        rows={4}
                    />
                </section>

                <section className="checkout__section">
                    <h2>Thông tin giao hàng</h2>

                    <div className="checkout__fields">
                        <div className="checkout__field">
                            <label htmlFor="customerName">Tên người nhận</label>
                            <input
                                id="customerName"
                                type="text"
                                value={customerName}
                                onChange={(e) => setCustomerName(e.target.value)}
                                placeholder="Nhập tên người nhận"
                            />
                        </div>

                        <div className="checkout__field">
                            <label htmlFor="phone">Số điện thoại</label>
                            <input
                                id="phone"
                                type="tel"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                placeholder="Nhập số điện thoại"
                            />
                        </div>

                        <div className="checkout__field">
                            <label htmlFor="address">Địa chỉ</label>
                            <input
                                id="address"
                                type="text"
                                value={address}
                                onChange={(e) => setAddress(e.target.value)}
                                placeholder="Nhập địa chỉ giao"
                            />
                        </div>

                        <div className="checkout__field">
                            <label>Ngày giao</label>
                            <label className="checkout__date-option">
                                <input
                                    type="radio"
                                    name="deliveryDate"
                                    value="Today"
                                    checked={deliveryDate === "Today"}
                                    defaultChecked
                                    onChange={(e) => setDeliveryDate(e.target.value)}
                                />
                                Hôm nay
                            </label>
                            <label className="checkout__date-option">
                                <input
                                    type="radio"
                                    name="deliveryDate"
                                    value="Tomorrow"
                                    checked={deliveryDate === "Tomorrow"}
                                    onChange={(e) => setDeliveryDate(e.target.value)}
                                />
                                Trưa mai
                            </label>
                        </div>
                    </div>
                </section>
            </div>

            <aside className="checkout__right">
                <section className="checkout__section">
                    <h2>Tóm tắt đơn hàng</h2>
                    <CartItemSummary />
                </section>

                <section className="checkout__section">
                    <h2>Phương thức thanh toán</h2>

                    <label className="checkout__payment-option">
                        <input
                            type="radio"
                            name="paymentMethod"
                            value="COD"
                            checked={paymentMethod === "COD"}
                            onChange={(e) => setPaymentMethod(e.target.value)}
                        />
                        Tiền mặt (COD)
                    </label>

                    <label className="checkout__payment-option">
                        <input
                            type="radio"
                            name="paymentMethod"
                            value="Bank Transfer"
                            checked={paymentMethod === "Bank Transfer"}
                            onChange={(e) => setPaymentMethod(e.target.value)}
                        />
                        Chuyển khoản ngân hàng
                    </label>
                </section>

                <button
                    className="checkout__confirm"
                    type="button"
                    onClick={handleConfirmOrder}
                >
                    Xác nhận thanh toán
                </button>

                <section className="checkout__static-info">
                    <h3>Thông tin Đặt hàng & Giao hàng</h3>
                    <p>
                        Vui lòng kiểm tra kỹ thông tin giao hàng
                        trước khi xác nhận đơn hàng của bạn.
                    </p>
                    <p>
                        Hãy đảm bảo số điện thoại của bạn luôn liên lạc được
                        để nhân viên giao hàng có thể liên hệ với bạn.
                    </p>
                </section>
            </aside>
        </div>
        </div>
    );
}

export default Checkout;
