import '../assets/scss/OrderMeal.css';
import type { CartSize, CartTopping } from '../redux/slices/cartSlice';

type OrderMealProps = {
    name: string;
    image: string;
    price: number;
    quantity: number;
    size: CartSize | null;
    topping: CartTopping[];
};

function OrderMeal({
                       name,
                       image,
                       price,
                       quantity,
                       size,
                       topping
                   }: OrderMealProps) {
    return (
        <div className="order-meal">
            <img
                className="order-meal__image"
                src={image}
                alt={name}
            />

            <div className="order-meal__info">
                <h3 className="order-meal__name">{name}</h3>

                {size && (
                    <p className="order-meal__option">
                        Size: {size.label}
                        {size.extra > 0 &&
                            ` (+${size.extra.toLocaleString("vi-VN")} VND)`}
                    </p>
                )}

                {topping.length > 0 && (
                    <p className="order-meal__option">
                        Toppings: {topping.map((item) => item.name).join(", ")}
                    </p>
                )}

                <p className="order-meal__price">
                    {price.toLocaleString("vi-VN")} VND
                </p>
            </div>

            <div className="order-meal__quantity">
                <span>Số lượng</span>
                <strong>{quantity}</strong>
            </div>
        </div>
    );
}

export default OrderMeal;