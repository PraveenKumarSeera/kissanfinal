'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

export async function login() {
  // In a real app, you'd verify credentials here
  cookies().set('auth_token', 'demo_user_token', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60 * 24 * 7, // 1 week
    path: '/',
  });
  redirect('/');
}

export async function logout() {
  cookies().delete('auth_token');
  redirect('/login');
}
