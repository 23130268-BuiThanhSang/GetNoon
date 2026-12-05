import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { CartSize, CartTopping } from "./cartSlice";

export type OrderItem = {
    mealId: number;
    name: string;
    image: string;
    price: number;
    quantity: number;
    size?: CartSize | null;
    topping?: CartTopping[];
};

export type Order = {
    id: string;
    items: OrderItem[];
    total: number;
    status: string;
    createdAt: string;

    customer: {
        name: string;
        phone: string;
        address: string;
    };

    deliveryDate: string;
    note: string;
    paymentMethod: string;
};

type NewOrder = Omit<Order, "id" | "total" | "status" | "createdAt">;

const loadOrders = (): Order[] => {
    try {
        const savedOrders = localStorage.getItem("orderHistory");

        if (savedOrders) {
            return JSON.parse(savedOrders) as Order[];
        }
    } catch (error) {
        console.error("Failed to load orders:", error);
    }

    return [];
};

const orderSlice = createSlice({
    name: "orders",
    initialState: {
        items: loadOrders()
    },
    reducers: {
        addOrder: (state, action: PayloadAction<NewOrder>) => {
            const items = action.payload.items;

            const newOrder: Order = {
                ...action.payload,
                id: crypto.randomUUID(),
                total: items.reduce(
                    (sum, item) => sum + item.price * item.quantity,
                    0
                ),
                status: "Pending",
                createdAt: new Date().toISOString()
            };

            state.items.unshift(newOrder);
        },

        clearOrders: (state) => {
            state.items = [];
        }
    }
});

export const { addOrder, clearOrders } = orderSlice.actions;

export default orderSlice.reducer;