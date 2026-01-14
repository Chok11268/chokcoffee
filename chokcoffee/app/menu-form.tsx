import React, { useState, useEffect, useRef } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Image,
    Alert,
    ActivityIndicator,
    ScrollView,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { menuAPI } from '@/services/api';

const categories = [
    { key: 'hot', label: '☕ ร้อน' },
    { key: 'cold', label: '🧊 เย็น' },
    { key: 'frappe', label: '🥤 ปั่น' },
    { key: 'tea', label: '🍵 ชา' },
    { key: 'bakery', label: '🥐 เบเกอรี่' },
    { key: 'other', label: '📦 อื่นๆ' },
];

export default function MenuFormScreen() {
    const { menuId } = useLocalSearchParams<{ menuId?: string }>();
    const isEditing = !!menuId;

    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [price, setPrice] = useState('');
    const [category, setCategory] = useState('hot');
    const [available, setAvailable] = useState(true);
    const [menuImage, setMenuImage] = useState<string | null>(null);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [selectedImage, setSelectedImage] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [isFetching, setIsFetching] = useState(isEditing);

    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (isEditing) {
            fetchMenu();
        }
    }, [menuId]);

    const fetchMenu = async () => {
        try {
            const response = await menuAPI.getById(menuId!);
            const menu = response.data;
            setName(menu.name);
            setDescription(menu.description || '');
            setPrice(menu.price.toString());
            setCategory(menu.category);
            setAvailable(menu.available);
            if (menu.image) {
                setMenuImage(`http://localhost:5000${menu.image}`);
            }
        } catch (error) {
            Alert.alert('ข้อผิดพลาด', 'ไม่สามารถโหลดข้อมูลเมนูได้');
            router.back();
        } finally {
            setIsFetching(false);
        }
    };

    // Web file handler
    const handleWebFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            if (!file.type.startsWith('image/')) {
                Alert.alert('แจ้งเตือน', 'กรุณาเลือกไฟล์รูปภาพเท่านั้น');
                return;
            }
            if (file.size > 5 * 1024 * 1024) {
                Alert.alert('แจ้งเตือน', 'ไฟล์ต้องมีขนาดไม่เกิน 5MB');
                return;
            }

            setSelectedFile(file);
            const reader = new FileReader();
            reader.onload = (e) => {
                setMenuImage(e.target?.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const pickImageMobile = async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('แจ้งเตือน', 'ต้องอนุญาตให้เข้าถึงรูปภาพ');
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [4, 3],
            quality: 0.8,
        });

        if (!result.canceled && result.assets[0]) {
            setMenuImage(result.assets[0].uri);
            setSelectedImage(result.assets[0]);
        }
    };

    const handleImagePress = () => {
        if (Platform.OS === 'web') {
            fileInputRef.current?.click();
        } else {
            pickImageMobile();
        }
    };

    const handleSave = async () => {
        if (!name.trim()) {
            Alert.alert('แจ้งเตือน', 'กรุณากรอกชื่อเมนู');
            return;
        }

        if (!price.trim() || isNaN(Number(price)) || Number(price) <= 0) {
            Alert.alert('แจ้งเตือน', 'กรุณากรอกราคาที่ถูกต้อง');
            return;
        }

        setIsLoading(true);
        try {
            const formData = new FormData();
            formData.append('name', name.trim());
            formData.append('description', description.trim());
            formData.append('price', price);
            formData.append('category', category);
            formData.append('available', String(available));

            if (Platform.OS === 'web' && selectedFile) {
                formData.append('image', selectedFile);
            } else if (selectedImage) {
                const filename = selectedImage.uri.split('/').pop();
                const match = /\.(\w+)$/.exec(filename || '');
                const type = match ? `image/${match[1]}` : 'image/jpeg';
                formData.append('image', {
                    uri: selectedImage.uri,
                    name: filename || 'menu.jpg',
                    type,
                } as any);
            }

            if (isEditing) {
                await menuAPI.update(menuId!, formData);
                Alert.alert('สำเร็จ', 'แก้ไขเมนูเรียบร้อยแล้ว', [
                    { text: 'ตกลง', onPress: () => router.back() },
                ]);
            } else {
                await menuAPI.create(formData);
                Alert.alert('สำเร็จ', 'เพิ่มเมนูเรียบร้อยแล้ว', [
                    { text: 'ตกลง', onPress: () => router.back() },
                ]);
            }
        } catch (error: any) {
            Alert.alert('ข้อผิดพลาด', error.response?.data?.message || 'บันทึกไม่สำเร็จ');
        } finally {
            setIsLoading(false);
        }
    };

    if (isFetching) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#6c5ce7" />
            </View>
        );
    }

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
            <ScrollView contentContainerStyle={styles.scrollContent}>
                {/* Hidden file input for web */}
                {Platform.OS === 'web' && (
                    <input
                        ref={fileInputRef as any}
                        type="file"
                        accept="image/*"
                        onChange={handleWebFileChange as any}
                        style={{ display: 'none' }}
                    />
                )}

                {/* Image */}
                <TouchableOpacity onPress={handleImagePress} activeOpacity={0.7}>
                    <View style={styles.imageContainer}>
                        {menuImage ? (
                            <Image source={{ uri: menuImage }} style={styles.image} />
                        ) : (
                            <View style={styles.imagePlaceholder}>
                                <Text style={styles.imagePlaceholderEmoji}>📷</Text>
                                <Text style={styles.imagePlaceholderText}>เลือกรูปเมนู</Text>
                            </View>
                        )}
                    </View>
                </TouchableOpacity>

                {/* Form */}
                <View style={styles.form}>
                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>ชื่อเมนู *</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="เช่น อเมริกาโน่"
                            placeholderTextColor="#666"
                            value={name}
                            onChangeText={setName}
                        />
                    </View>

                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>รายละเอียด</Text>
                        <TextInput
                            style={[styles.input, styles.textArea]}
                            placeholder="รายละเอียดเมนู..."
                            placeholderTextColor="#666"
                            value={description}
                            onChangeText={setDescription}
                            multiline
                            numberOfLines={3}
                        />
                    </View>

                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>ราคา (บาท) *</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="50"
                            placeholderTextColor="#666"
                            value={price}
                            onChangeText={setPrice}
                            keyboardType="numeric"
                        />
                    </View>

                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>หมวดหมู่</Text>
                        <View style={styles.categoryContainer}>
                            {categories.map((cat) => (
                                <TouchableOpacity
                                    key={cat.key}
                                    style={[
                                        styles.categoryOption,
                                        category === cat.key && styles.categoryOptionActive,
                                    ]}
                                    onPress={() => setCategory(cat.key)}
                                >
                                    <Text
                                        style={[
                                            styles.categoryOptionText,
                                            category === cat.key && styles.categoryOptionTextActive,
                                        ]}
                                    >
                                        {cat.label}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>

                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>สถานะ</Text>
                        <View style={styles.toggleContainer}>
                            <TouchableOpacity
                                style={[styles.toggleOption, available && styles.toggleOptionActive]}
                                onPress={() => setAvailable(true)}
                            >
                                <Text style={[styles.toggleText, available && styles.toggleTextActive]}>
                                    ✅ พร้อมขาย
                                </Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.toggleOption, !available && styles.toggleOptionInactive]}
                                onPress={() => setAvailable(false)}
                            >
                                <Text style={[styles.toggleText, !available && styles.toggleTextActive]}>
                                    ❌ หมด
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>

                {/* Buttons */}
                <View style={styles.buttonContainer}>
                    <TouchableOpacity
                        style={[styles.saveButton, isLoading && styles.buttonDisabled]}
                        onPress={handleSave}
                        disabled={isLoading}
                    >
                        {isLoading ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <Text style={styles.saveButtonText}>
                                {isEditing ? '💾 บันทึก' : '➕ เพิ่มเมนู'}
                            </Text>
                        )}
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.cancelButton}
                        onPress={() => router.back()}
                        disabled={isLoading}
                    >
                        <Text style={styles.cancelButtonText}>ยกเลิก</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#1a1a2e',
    },
    loadingContainer: {
        flex: 1,
        backgroundColor: '#1a1a2e',
        justifyContent: 'center',
        alignItems: 'center',
    },
    scrollContent: {
        padding: 24,
    },
    imageContainer: {
        height: 200,
        backgroundColor: '#252542',
        borderRadius: 16,
        overflow: 'hidden',
        marginBottom: 24,
        cursor: 'pointer' as any,
    },
    image: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    imagePlaceholder: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    imagePlaceholderEmoji: {
        fontSize: 48,
        marginBottom: 8,
    },
    imagePlaceholderText: {
        color: '#888',
        fontSize: 16,
    },
    form: {
        marginBottom: 24,
    },
    inputContainer: {
        marginBottom: 20,
    },
    label: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 8,
    },
    input: {
        backgroundColor: '#252542',
        borderRadius: 12,
        padding: 16,
        fontSize: 16,
        color: '#fff',
        borderWidth: 1,
        borderColor: '#3d3d5c',
    },
    textArea: {
        minHeight: 80,
        textAlignVertical: 'top',
    },
    categoryContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    categoryOption: {
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: '#252542',
        borderWidth: 1,
        borderColor: '#3d3d5c',
    },
    categoryOptionActive: {
        backgroundColor: '#6c5ce7',
        borderColor: '#6c5ce7',
    },
    categoryOptionText: {
        color: '#888',
        fontSize: 13,
    },
    categoryOptionTextActive: {
        color: '#fff',
    },
    toggleContainer: {
        flexDirection: 'row',
        gap: 12,
    },
    toggleOption: {
        flex: 1,
        padding: 14,
        borderRadius: 12,
        backgroundColor: '#252542',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#3d3d5c',
    },
    toggleOptionActive: {
        backgroundColor: '#27ae60',
        borderColor: '#27ae60',
    },
    toggleOptionInactive: {
        backgroundColor: '#e74c3c',
        borderColor: '#e74c3c',
    },
    toggleText: {
        color: '#888',
        fontSize: 14,
    },
    toggleTextActive: {
        color: '#fff',
        fontWeight: 'bold',
    },
    buttonContainer: {
        gap: 12,
    },
    saveButton: {
        backgroundColor: '#6c5ce7',
        borderRadius: 12,
        padding: 16,
        alignItems: 'center',
    },
    buttonDisabled: {
        opacity: 0.7,
    },
    saveButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    cancelButton: {
        backgroundColor: 'transparent',
        borderRadius: 12,
        padding: 16,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#3d3d5c',
    },
    cancelButtonText: {
        color: '#888',
        fontSize: 16,
    },
});
