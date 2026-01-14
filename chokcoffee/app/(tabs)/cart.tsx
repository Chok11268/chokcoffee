import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    Image,
    Alert,
} from 'react-native';
import { router } from 'expo-router';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { orderAPI } from '@/services/api';

export default function CartScreen() {
    const { items, updateQuantity, removeItem, clearCart, getTotalPrice } = useCart();
    const { user } = useAuth();

    const handleCheckout = async () => {
        if (!user) {
            Alert.alert('แจ้งเตือน', 'กรุณาเข้าสู่ระบบก่อนสั่งซื้อ', [
                { text: 'ยกเลิก', style: 'cancel' },
                { text: 'เข้าสู่ระบบ', onPress: () => router.push('/(auth)/login') },
            ]);
            return;
        }

        if (items.length === 0) {
            Alert.alert('แจ้งเตือน', 'ตะกร้าว่างเปล่า');
            return;
        }

        try {
            await orderAPI.create({ items });
            clearCart();
            Alert.alert('สำเร็จ', 'สั่งซื้อเรียบร้อยแล้ว', [
                { text: 'ดูออเดอร์', onPress: () => router.push('/(tabs)/orders') },
            ]);
        } catch (error: any) {
            Alert.alert('ข้อผิดพลาด', error.response?.data?.message || 'สั่งซื้อไม่สำเร็จ');
        }
    };

    const renderCartItem = ({ item }: { item: typeof items[0] }) => (
        <View style={styles.cartItem}>
            <View style={styles.itemImageContainer}>
                {item.image ? (
                    <Image
                        source={{ uri: `http://localhost:5000${item.image}` }}
                        style={styles.itemImage}
                    />
                ) : (
                    <View style={styles.itemImagePlaceholder}>
                        <Text style={styles.placeholderEmoji}>☕</Text>
                    </View>
                )}
            </View>
            <View style={styles.itemInfo}>
                <Text style={styles.itemName}>{item.name}</Text>
                <Text style={styles.itemPrice}>฿{item.price}</Text>
            </View>
            <View style={styles.quantityContainer}>
                <TouchableOpacity
                    style={styles.quantityButton}
                    onPress={() => updateQuantity(item.menuId, item.quantity - 1)}
                >
                    <Text style={styles.quantityButtonText}>−</Text>
                </TouchableOpacity>
                <Text style={styles.quantityText}>{item.quantity}</Text>
                <TouchableOpacity
                    style={styles.quantityButton}
                    onPress={() => updateQuantity(item.menuId, item.quantity + 1)}
                >
                    <Text style={styles.quantityButtonText}>+</Text>
                </TouchableOpacity>
            </View>
            <TouchableOpacity
                style={styles.removeButton}
                onPress={() => removeItem(item.menuId)}
            >
                <Text style={styles.removeButtonText}>✕</Text>
            </TouchableOpacity>
        </View>
    );

    return (
        <View style={styles.container}>
            <FlatList
                data={items}
                renderItem={renderCartItem}
                keyExtractor={(item) => item.menuId}
                contentContainerStyle={styles.listContent}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyEmoji}>🛒</Text>
                        <Text style={styles.emptyText}>ตะกร้าว่างเปล่า</Text>
                        <Text style={styles.emptySubtext}>เพิ่มเมนูที่ชอบลงตะกร้าได้เลย</Text>
                    </View>
                }
            />
            {items.length > 0 && (
                <View style={styles.footer}>
                    <View style={styles.totalContainer}>
                        <Text style={styles.totalLabel}>รวมทั้งหมด</Text>
                        <Text style={styles.totalPrice}>฿{getTotalPrice()}</Text>
                    </View>
                    <TouchableOpacity style={styles.checkoutButton} onPress={handleCheckout}>
                        <Text style={styles.checkoutButtonText}>สั่งซื้อ</Text>
                    </TouchableOpacity>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#1a1a2e',
    },
    listContent: {
        padding: 16,
        flexGrow: 1,
    },
    cartItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#252542',
        borderRadius: 12,
        padding: 12,
        marginBottom: 12,
    },
    itemImageContainer: {
        width: 60,
        height: 60,
        borderRadius: 8,
        overflow: 'hidden',
        backgroundColor: '#3d3d5c',
    },
    itemImage: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    itemImagePlaceholder: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    placeholderEmoji: {
        fontSize: 24,
    },
    itemInfo: {
        flex: 1,
        marginLeft: 12,
    },
    itemName: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 4,
    },
    itemPrice: {
        color: '#6c5ce7',
        fontSize: 14,
        fontWeight: 'bold',
    },
    quantityContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#1a1a2e',
        borderRadius: 8,
        padding: 4,
    },
    quantityButton: {
        width: 28,
        height: 28,
        justifyContent: 'center',
        alignItems: 'center',
    },
    quantityButtonText: {
        color: '#6c5ce7',
        fontSize: 20,
        fontWeight: 'bold',
    },
    quantityText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
        marginHorizontal: 8,
    },
    removeButton: {
        marginLeft: 12,
        padding: 8,
    },
    removeButtonText: {
        color: '#e74c3c',
        fontSize: 16,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingTop: 100,
    },
    emptyEmoji: {
        fontSize: 64,
        marginBottom: 16,
    },
    emptyText: {
        color: '#fff',
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 8,
    },
    emptySubtext: {
        color: '#888',
        fontSize: 14,
    },
    footer: {
        padding: 16,
        backgroundColor: '#252542',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
    },
    totalContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    totalLabel: {
        color: '#888',
        fontSize: 16,
    },
    totalPrice: {
        color: '#fff',
        fontSize: 24,
        fontWeight: 'bold',
    },
    checkoutButton: {
        backgroundColor: '#6c5ce7',
        borderRadius: 12,
        padding: 16,
        alignItems: 'center',
    },
    checkoutButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
});
