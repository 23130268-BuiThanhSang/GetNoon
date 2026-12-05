import { useAppSelector } from "../redux/Hooks/hooks.tsx";

function CartItemSummary() {
    const cartItems = useAppSelector((state) => state.cart.items);

    const selectedItems = cartItems.filter((item) => item.selected);

    const getUnitPrice = (item: typeof cartItems[number]) => {
        const sizePrice = item.size?.extra ?? 0;

        const toppingPrice = (item.topping ?? []).reduce(
            (total, topping) => total + topping.price,
            0
        );

        return item.meal.price + sizePrice + toppingPrice;
    };

    const totalPrice = selectedItems.reduce(
        (total, item) => total + getUnitPrice(item) * item.quantity,
        0
    );

    return (
        <div>
            {selectedItems.length === 0 ? (
                <p>No items selected.</p>
            ) : (
                <div className="cart__summary-list">
                    {selectedItems.map((item) => (
                        <div className="cart__summary-item" key={item.cartItemId}>
                            <img
                                className="cart__summary-image"
                                src={item.meal.image}
                                alt={item.meal.name}
                            />

                            <div className="cart__summary-info">
                                <div className="cart__summary-details">
                                    <h4>{item.meal.name}</h4>

                                    {item.size && (
                                        <p className="cart-item__option">
                                            Size: {item.size.label}
                                            {item.size.extra > 0 &&
                                                ` (+${item.size.extra.toLocaleString("vi-VN")} VND)`}
                                        </p>
                                    )}

                                    {(item.topping?.length ?? 0) > 0 && (
                                        <p className="cart-item__option">
                                            {item.topping.map((topping, index) => (
                                                <span key={topping.id}>
                                                {index > 0 && ", "}
                                                    {topping.name}
                                                    {` (+${topping.price.toLocaleString("vi-VN")} VND)`}
                                            </span>
                                            ))}
                                        </p>
                                    )}
                                </div>

                                <div className="cart__summary-meta">
                                    <span>Số phần: {item.quantity}</span>

                                    <strong>
                                        {(getUnitPrice(item) * item.quantity)
                                            .toLocaleString("vi-VN")} VND
                                    </strong>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <div className="cart__summary-total">
                <span>Tổng tiền</span>
                <strong>
                    {totalPrice.toLocaleString("vi-VN")} VND
                </strong>
            </div>
        </div>
    );
}

export default CartItemSummary;
