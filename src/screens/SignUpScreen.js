import React, { useState } from 'react';
import { Alert } from 'react-native';
import AuthLayout from '../components/AuthLayout';
import AuthInput from '../components/AuthInput';
import Button from '../components/Button';
import { useAuth } from '../context/AuthContext';

export default function SignUpScreen({ navigation }) {
  const { signUp } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const validate = () => {
    const e = {};
    if (name.trim().length < 2) e.name = 'Enter your name.';
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) e.email = 'Enter a valid email.';
    if (password.length < 6) e.password = 'Password must be at least 6 characters.';
    if (confirm !== password) e.confirm = 'Passwords do not match.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const onSubmit = async () => {
    if (!validate()) return;
    setBusy(true);
    try {
      await signUp({ name, email, password });
    } catch (err) {
      Alert.alert('Sign up failed', err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout
      title="Start your notebook"
      subtitle="Create an account to organize your study time."
      footerText="Already have an account?"
      footerLink="Log In"
      onFooterPress={() => navigation.navigate('Login')}
    >
      <AuthInput
        label="Full name"
        placeholder="Your name"
        autoCapitalize="words"
        value={name}
        onChangeText={setName}
        error={errors.name}
      />
      <AuthInput
        label="Email"
        placeholder="you@example.com"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
        error={errors.email}
      />
      <AuthInput
        label="Password"
        placeholder="At least 6 characters"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
        error={errors.password}
      />
      <AuthInput
        label="Confirm password"
        placeholder="Repeat your password"
        secureTextEntry
        value={confirm}
        onChangeText={setConfirm}
        error={errors.confirm}
      />
      <Button title={busy ? 'Please wait...' : 'Sign Up'} onPress={onSubmit} disabled={busy} />
    </AuthLayout>
  );
}