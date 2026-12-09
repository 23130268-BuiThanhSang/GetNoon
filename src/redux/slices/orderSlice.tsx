import { createSlice, createAsyncThunk, type PayloadAction } from "@reduxjs/toolkit";
import type { CartSize, CartTopping } from "./cartSlice";
import {API_URL} from "../../config/api.ts";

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
    userId: string;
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
export const saveOrder = createAsyncThunk(
    "orders/saveOrder",
    async (order: Order) => {
        const response = await fetch(`${API_URL}/orders`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(order)
        });

        if (!response.ok) {
            throw new Error("Failed to save order");
        }

        return await response.json() as Order;
    }
);

const orderSlice = createSlice({
    name: "orders",
    initialState: {
        items: []
    },
    reducers: {
        addOrder: {
            prepare: (order: NewOrder) => {
                return {
                    payload: {
                        ...order,
                        id: crypto.randomUUID(),
                        total: order.items.reduce(
                            (sum, item) => sum + item.price * item.quantity,
                            0
                        ),
                        status: "Pending",
                        createdAt: new Date().toISOString()
                    } as Order
                };
            },
            reducer: (state, action: PayloadAction<Order>) => {
                state.items.unshift(action.payload);
            }
        },
        removeOrder: (state, action: PayloadAction<string>) => {
            state.items = state.items.filter(
                (order) => order.id !== action.payload
            );
        },
        clearOrders: (state) => {
            state.items = [];
        }
    }
});

export const { addOrder,removeOrder,clearOrders } = orderSlice.actions;

export default orderSlice.reducer;