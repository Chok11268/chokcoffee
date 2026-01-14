import React, { createContext, useContext, useState, ReactNode } from 'react';

interface CartItem {
    menuId: string;
    name: string;
    price: number;
    quantity: number;
    image?: string;
    note?: string;
}

interface CartContextType {
    items: CartItem[];
    addItem: (item: Omit<CartItem, 'quantity'>) => void;
    removeItem: (menuId: string) => void;
    updateQuantity: (menuId: string, quantity: number) => void;
    clearCart: () => void;
    getTotalPrice: () => number;
    getTotalItems: () => number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const useCart = () => {
    const context = useContext(CartContext);
    if (!context) {
        throw new Error('useCart must be used within a CartProvider');
    }
    return context;
};

interface CartProviderProps {
    children: ReactNode;
}

export const CartProvider: React.FC<CartProviderProps> = ({ children }) => {
    const [items, setItems] = useState<CartItem[]>([]);

    const addItem = (item: Omit<CartItem, 'quantity'>) => {
        setItems((prevItems) => {
            const existingItem = prevItems.find((i) => i.menuId === item.menuId);
            if (existingItem) {
                return prevItems.map((i) =>
                    i.menuId === item.menuId ? { ...i, quantity: i.quantity + 1 } : i
                );
            }
            return [...prevItems, { ...item, quantity: 1 }];
        });
    };

    const removeItem = (menuId: string) => {
        setItems((prevItems) => prevItems.filter((i) => i.menuId !== menuId));
    };

    const updateQuantity = (menuId: string, quantity: number) => {
        if (quantity <= 0) {
            removeItem(menuId);
            return;
        }
        setItems((prevItems) =>
            prevItems.map((i) => (i.menuId === menuId ? { ...i, quantity } : i))
        );
    };

    const clearCart = () => {
        setItems([]);
    };

    const getTotalPrice = () => {
        return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    };

    const getTotalItems = () => {
        return items.reduce((sum, item) => sum + item.quantity, 0);
    };

    return (
        <CartContext.Provider
            value={{
                items,
                addItem,
                removeItem,
                updateQuantity,
                clearCart,
                getTotalPrice,
                getTotalItems,
            }}
        >
            {children}
        </CartContext.Provider>
    );
};
