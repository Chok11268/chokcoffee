import React, { useState, useRef } from 'react';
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
import { router } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '@/context/AuthContext';
import { authAPI } from '@/services/api';

export default function EditProfileScreen() {
    const { user, updateUser } = useAuth();
    const [username, setUsername] = useState(user?.username || '');
    const [email, setEmail] = useState(user?.email || '');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [profileImage, setProfileImage] = useState<string | null>(
        user?.profileImage ? `http://localhost:5000${user.profileImage}` : null
    );
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [selectedImage, setSelectedImage] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(false);

    // Ref for web file input
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Web file handler
    const handleWebFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            // Validate file type
            if (!file.type.startsWith('image/')) {
                Alert.alert('แจ้งเตือน', 'กรุณาเลือกไฟล์รูปภาพเท่านั้น');
                return;
            }
            // Validate file size (5MB)
            if (file.size > 5 * 1024 * 1024) {
                Alert.alert('แจ้งเตือน', 'ไฟล์ต้องมีขนาดไม่เกิน 5MB');
                return;
            }

            setSelectedFile(file);
            const reader = new FileReader();
            reader.onload = (e) => {
                setProfileImage(e.target?.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const pickImageMobile = async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('แจ้งเตือน', 'ต้องอนุญาตให้เข้าถึงรูปภาพเพื่อเลือกรูปโปรไฟล์');
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
        });

        if (!result.canceled && result.assets[0]) {
            setProfileImage(result.assets[0].uri);
            setSelectedImage(result.assets[0]);
        }
    };

    const takePhotoMobile = async () => {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('แจ้งเตือน', 'ต้องอนุญาตให้เข้าถึงกล้องเพื่อถ่ายรูป');
            return;
        }

        const result = await ImagePicker.launchCameraAsync({
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
        });

        if (!result.canceled && result.assets[0]) {
            setProfileImage(result.assets[0].uri);
            setSelectedImage(result.assets[0]);
        }
    };

    const handleImagePress = () => {
        if (Platform.OS === 'web') {
            // Trigger file input click on web
            fileInputRef.current?.click();
        } else {
            // Show options on mobile
            Alert.alert('เลือกรูปโปรไฟล์', 'เลือกวิธีการ', [
                { text: 'ยกเลิก', style: 'cancel' },
                { text: '📷 ถ่ายรูป', onPress: takePhotoMobile },
                { text: '🖼️ เลือกจากอัลบั้ม', onPress: pickImageMobile },
            ]);
        }
    };

    const handleSave = async () => {
        if (!username.trim()) {
            Alert.alert('แจ้งเตือน', 'กรุณากรอกชื่อผู้ใช้');
            return;
        }

        if (!email.trim()) {
            Alert.alert('แจ้งเตือน', 'กรุณากรอกอีเมล');
            return;
        }

        if (password && password !== confirmPassword) {
            Alert.alert('แจ้งเตือน', 'รหัสผ่านไม่ตรงกัน');
            return;
        }

        if (password && password.length < 6) {
            Alert.alert('แจ้งเตือน', 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร');
            return;
        }

        setIsLoading(true);
        try {
            const formData = new FormData();
            formData.append('username', username);
            formData.append('email', email);

            if (password) {
                formData.append('password', password);
            }

            // Handle image upload differently for web vs mobile
            if (Platform.OS === 'web' && selectedFile) {
                formData.append('profileImage', selectedFile);
            } else if (selectedImage) {
                const filename = selectedImage.uri.split('/').pop();
                const match = /\.(\w+)$/.exec(filename || '');
                const type = match ? `image/${match[1]}` : 'image/jpeg';

                formData.append('profileImage', {
                    uri: selectedImage.uri,
                    name: filename || 'profile.jpg',
                    type,
                } as any);
            }

            const response = await authAPI.updateProfile(formData);
            updateUser(response.data);

            Alert.alert('สำเร็จ', 'บันทึกโปรไฟล์เรียบร้อยแล้ว', [
                { text: 'ตกลง', onPress: () => router.back() },
            ]);
        } catch (error: any) {
            Alert.alert('ข้อผิดพลาด', error.response?.data?.message || 'บันทึกไม่สำเร็จ');
        } finally {
            setIsLoading(false);
        }
    };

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

                {/* Profile Image */}
                <View style={styles.imageSection}>
                    <TouchableOpacity onPress={handleImagePress} activeOpacity={0.7}>
                        <View style={styles.avatarContainer}>
                            {profileImage ? (
                                <Image source={{ uri: profileImage }} style={styles.avatar} />
                            ) : (
                                <View style={styles.avatarPlaceholder}>
                                    <Text style={styles.avatarText}>
                                        {username.charAt(0).toUpperCase() || '?'}
                                    </Text>
                                </View>
                            )}
                            <View style={styles.editBadge}>
                                <Text style={styles.editBadgeText}>📷</Text>
                            </View>
                        </View>
                    </TouchableOpacity>
                    <Text style={styles.changePhotoText}>
                        {Platform.OS === 'web' ? 'คลิกเพื่อเลือกรูปโปรไฟล์' : 'แตะเพื่อเปลี่ยนรูปโปรไฟล์'}
                    </Text>
                </View>

                {/* Form */}
                <View style={styles.form}>
                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>ชื่อผู้ใช้</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="ชื่อผู้ใช้"
                            placeholderTextColor="#666"
                            value={username}
                            onChangeText={setUsername}
                            autoCapitalize="none"
                        />
                    </View>

                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>อีเมล</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="your@email.com"
                            placeholderTextColor="#666"
                            value={email}
                            onChangeText={setEmail}
                            keyboardType="email-address"
                            autoCapitalize="none"
                        />
                    </View>

                    <View style={styles.divider} />

                    <Text style={styles.sectionTitle}>เปลี่ยนรหัสผ่าน (ไม่บังคับ)</Text>

                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>รหัสผ่านใหม่</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="••••••••"
                            placeholderTextColor="#666"
                            value={password}
                            onChangeText={setPassword}
                            secureTextEntry
                        />
                    </View>

                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>ยืนยันรหัสผ่าน</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="••••••••"
                            placeholderTextColor="#666"
                            value={confirmPassword}
                            onChangeText={setConfirmPassword}
                            secureTextEntry
                        />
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
                            <Text style={styles.saveButtonText}>💾 บันทึก</Text>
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
    scrollContent: {
        padding: 24,
    },
    imageSection: {
        alignItems: 'center',
        marginBottom: 32,
    },
    avatarContainer: {
        position: 'relative',
        cursor: 'pointer' as any,
    },
    avatar: {
        width: 120,
        height: 120,
        borderRadius: 60,
        borderWidth: 3,
        borderColor: '#6c5ce7',
    },
    avatarPlaceholder: {
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: '#6c5ce7',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 3,
        borderColor: '#8b7cf7',
    },
    avatarText: {
        fontSize: 48,
        fontWeight: 'bold',
        color: '#fff',
    },
    editBadge: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        backgroundColor: '#252542',
        width: 36,
        height: 36,
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#6c5ce7',
    },
    editBadgeText: {
        fontSize: 18,
    },
    changePhotoText: {
        color: '#6c5ce7',
        fontSize: 14,
        marginTop: 12,
    },
    form: {
        marginBottom: 24,
    },
    inputContainer: {
        marginBottom: 16,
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
    divider: {
        height: 1,
        backgroundColor: '#3d3d5c',
        marginVertical: 24,
    },
    sectionTitle: {
        color: '#888',
        fontSize: 14,
        marginBottom: 16,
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
