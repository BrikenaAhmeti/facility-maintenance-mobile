import { useRef, useState } from 'react';
import type { LoginIssue } from '../model/session';
import { useSession } from './session-provider';

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const useSignIn = () => {
  const { signIn } = useSession();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [issue, setIssue] = useState<LoginIssue>();
  const [busy, setBusy] = useState(false);
  const pending = useRef(false);
  const validEmail = emailPattern.test(email.trim());

  const submit = async () => {
    if (pending.current) return;
    setSubmitted(true);
    setIssue(undefined);
    if (!validEmail || !password) return;
    pending.current = true;
    setBusy(true);
    try {
      setIssue(await signIn(email, password));
    } finally {
      pending.current = false;
      setBusy(false);
    }
  };

  return {
    email,
    password,
    setEmail,
    setPassword,
    showPassword,
    togglePassword: () => setShowPassword((visible) => !visible),
    invalidEmail: submitted && !validEmail,
    emptyPassword: submitted && !password,
    issue,
    busy,
    submit,
  };
};
