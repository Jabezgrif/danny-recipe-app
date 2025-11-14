'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Parse from '@/lib/parseConfig';
import { usePathname } from 'next/navigation';
import { BellIcon, Bars3Icon, XMarkIcon } from '@heroicons/react/24/outline';
import { ChevronDownIcon, ChevronUpIcon } from '@heroicons/react/24/solid';
import { toast } from "react-toastify"
import { useAuth } from "@/app/AuthContext";
import {
    Disclosure,
    DisclosureButton,
    DisclosurePanel,
    Menu,
    MenuButton,
    MenuItem,
    MenuItems,
} from '@headlessui/react';

export default function Navbar() {
    // Get the current pathname
    const pathname = usePathname();
    // Get the router object
    const router = useRouter();
    // Get the user object and set user function from the useAuth hook
    const { user, setUser } = useAuth();

    // Fetch the current user when the component mounts
    useEffect(() => {
        async function fetchUser() {
            const user = await Parse.User.currentAsync();
            if (user) {
                setUser(user);
            }
        }
        fetchUser();
    }, []);

    // Handle the logout function
    const handleLogout = async () => {
        try {
            // Log the user out
            await Parse.User.logOut();
            // Set the user to null
            setUser(null);
            // Show a success toast
            toast.success('Logged out successfully');
            // Redirect to the auth page
            router.push('/auth');
        } catch (error) {
            // Log any errors
            console.error('Error logging out:', error);
        }
    };

    // Get the username from the user object or set it to 'Guest'
    const username = user?.getUsername() || 'Guest';
    // Set the avatar URL
    const avatarUrl = "https://cdn.flyonui.com/fy-assets/avatar/avatar-1.png";
    // If the current pathname is '/auth', return null
    if (pathname === '/auth') return null;

    return (
<Disclosure as="nav" className="navbar bg-transparent backdrop-blur-sm rounded-box shadow-base-300/20 shadow-sm z-10">


            <div className="mx-auto max-w-7xl px-2 sm:px-6 lg:px-8">
                <div className="relative flex h-16 items-center justify-between">
                    <div className="absolute inset-y-0 left-0 flex items-center sm:hidden">
                        <DisclosureButton className="relative inline-flex items-center justify-center rounded-md p-2 text-gray-400 hover:bg-gray-700 hover:text-white focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white">
                            <Bars3Icon className="block h-6 w-6 ui-open:hidden" />
                            <XMarkIcon className="hidden h-6 w-6 ui-open:block" />
                        </DisclosureButton>
                    </div>

                    <div className="flex flex-1 items-center justify-center sm:items-stretch sm:justify-start">
                        <Link href="/" className="flex items-center gap-2">
                            <Image src="/main_logo.png" alt="Logo" width={32} height={32} className="rounded-full" />
                            <span className="text-chocolate font-semibold text-lg">Danny’s Delightful Bakes</span>
                        </Link>

                        <div className="hidden sm:ml-6 sm:block">
                            <div className="flex space-x-4">
                                <Link
                                    href="/"
                                    className={`rounded-md px-3 py-2 text-sm font-medium ${pathname === "/"
                                        ? "text-white bg-columbia_blue"
                                        : "text-meat_brown hover:bg-columbia_blue hover:text-white"
                                        }`}>
                                    Home
                                </Link>
                                {user && (
                                    <Menu as="div" className="relative">
                                        <MenuButton className={`inline-flex gap-2 items-center rounded-md px-3 py-2 text-sm font-medium ${pathname === "/manage/posts" || pathname === "/manage/comments"
                                            ? "text-white bg-columbia_blue"
                                            : "text-meat_brown hover:bg-columbia_blue hover:text-white"
                                            }`}>
                                            Manage
                                            <ChevronDownIcon className="size-4" />
                                        </MenuButton>
                                        <MenuItems className="absolute z-20 mt-2 w-40 origin-top-left rounded-md bg-white shadow-lg ring-1 ring-black/5 focus:outline-none">
                                            <MenuItem>
                                                {({ focus }) => (
                                                    <Link
                                                        href="/manage/recipes"
                                                        className={`block px-4 py-2 text-sm ${focus ? 'bg-gray-100' : 'text-gray-700'}`}
                                                    >
                                                        Your Recipes
                                                    </Link>
                                                )}
                                            </MenuItem>
                                            <MenuItem>
                                                {({ focus }) => (
                                                    <Link
                                                        href="/manage/comments"
                                                        className={`block px-4 py-2 text-sm ${focus ? 'bg-gray-100' : 'text-gray-700'}`}
                                                    >
                                                        Comments
                                                    </Link>
                                                )}
                                            </MenuItem>
                                        </MenuItems>
                                    </Menu>
                                )}
                                {user && (
                                    <Link
                                        href="/create"
                                        className={`rounded-md px-3 py-2 text-sm font-medium ${pathname === "/create"
                                            ? "text-white bg-columbia_blue"
                                            : "text-meat_brown hover:bg-columbia_blue hover:text-white"
                                            }`}
                                    >
                                        Create Recipe
                                    </Link>
                                )}
                                <Link
                                    href="/about"
                                    className={`rounded-md px-3 py-2 text-sm font-medium ${pathname === "/about"
                                        ? "text-white bg-columbia_blue"
                                        : "text-meat_brown hover:bg-columbia_blue hover:text-white"
                                        }`}>
                                    About
                                </Link>
                            </div>
                        </div>
                    </div>

                    <div className="hidden sm:flex absolute inset-y-0 right-0 items-center pr-2 sm:static sm:inset-auto sm:ml-6 sm:pr-0">

                        <button
                            type="button"
                            className="relative rounded-full bg-bg-mint p-1 text-gray-500 hover:text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-white"
                        >
                            <span className="sr-only">View notifications</span>
                            <BellIcon className="h-6 w-6 " />
                        </button>

                        <Menu as="div" className="relative ml-3">
                            <div>
                                <MenuButton className="relative flex rounded-full bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-white">
                                    <span className="sr-only">Open user menu</span>
                                    <img
                                        className="h-8 w-8 rounded-full"
                                        src={'https://res.cloudinary.com/dou0jhjtx/image/upload/v1750159701/Default_pfp_cznk3b.jpg'}
                                        alt=""
                                    />
                                </MenuButton>
                            </div>
                            <MenuItems className="absolute right-0 z-10 mt-2 w-48 origin-top-right rounded-md bg-white py-1 shadow-lg ring-1 ring-black/5 focus:outline-none">
                                {user ? (
                                    <>
                                        <MenuItem>
                                            <div className="h-14 gap-2 flex flex-col justify-center px-4 py-2">
                                                <p className="font-semibold text-sm">Signed in as</p>
                                                <p className="font-semibold text-sm">{user.get('name') || user.get('email')}</p>
                                            </div>
                                        </MenuItem>
                                        <MenuItem>
                                            <Link href="/manage/profile" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                                                Your Profile
                                            </Link>
                                        </MenuItem>
                                        <MenuItem>
                                            <Link href="#" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                                                Settings
                                            </Link>
                                        </MenuItem>
                                        <MenuItem>
                                            <button
                                                onClick={handleLogout}
                                                className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                                            >
                                                Sign out
                                            </button>
                                        </MenuItem>
                                    </>
                                ) : (
                                    <MenuItem>
                                        <Link
                                            href="/auth"
                                            className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                                        >
                                            Login
                                        </Link>
                                    </MenuItem>
                                )}
                            </MenuItems>
                        </Menu>
                    </div>
                </div>
            </div>

            <DisclosurePanel className="sm:hidden">
                <div className="space-y-1 px-2 pt-2 pb-3">
                    {/* Home */}
                    <DisclosureButton
                        as="a"
                        href="/"
                        className="block rounded-md px-3 py-2 text-base font-medium bg-gray-900 text-white"
                    >
                        Home
                    </DisclosureButton>

                    {/* Manage Dropdown */}
                    {user && (
                        <div className="px-3">

                            <Disclosure>
                                {({ open }) => (
                                    <div>
                                        <DisclosureButton className="flex w-full items-center justify-between rounded-md px-0 py-2 text-base font-medium text-gray-300 hover:bg-gray-700 hover:text-white">
                                            Manage
                                            {open ? (
                                                <ChevronUpIcon className="h-5 w-5 text-gray-300" />
                                            ) : (
                                                <ChevronDownIcon className="h-5 w-5 text-gray-300" />
                                            )}
                                        </DisclosureButton>
                                        <DisclosurePanel className="pl-4 pt-1 pb-2 space-y-1">
                                            <Link
                                                href="/manage/recipes"
                                                className="block rounded-md px-3 py-2 text-sm text-gray-300 hover:bg-gray-700 hover:text-white"
                                            >
                                                Your Recipes
                                            </Link>
                                            <Link
                                                href="/manage/comments"
                                                className="block rounded-md px-3 py-2 text-sm text-gray-300 hover:bg-gray-700 hover:text-white"
                                            >
                                                Comments
                                            </Link>
                                        </DisclosurePanel>
                                    </div>
                                )}
                            </Disclosure>
                        </div>
                    )}
                    {/* Create Blog (if logged in) */}
                    {user && (
                        <DisclosureButton
                            as="a"
                            href="/create"
                            className="block rounded-md px-3 py-2 text-base font-medium text-gray-300 hover:bg-gray-700 hover:text-white"
                        >
                            Create Blog
                        </DisclosureButton>
                    )}
                    {/* About */}
                    <DisclosureButton
                        as="a"
                        href="/about"
                        className="block rounded-md px-3 py-2 text-base font-medium text-gray-300 hover:bg-gray-700 hover:text-white"
                    >
                        About
                    </DisclosureButton>

                    {/* Profile and Settings (if logged in) */}
                    {user && (
                        <div>
                            <DisclosureButton
                                as='a'
                                href="/manage/profile"
                                className="block rounded-md px-3 py-2 text-base font-medium text-gray-300 hover:bg-gray-700 hover:text-white"
                            >
                                Your Profile
                            </DisclosureButton>
                            <DisclosureButton
                                as='a'
                                href="#"
                                className="block rounded-md px-3 py-2 text-base font-medium text-gray-300 hover:bg-gray-700 hover:text-white"
                            >
                                Settings
                            </DisclosureButton>
                        </div>
                    )}


                    <div className="border-t border-gray-200 px-4 py-4">
                        {user ? (
                            <div className="flex items-center space-x-3">
                                <img
                                    className="h-8 w-8 rounded-full"
                                    src={`https://ui-avatars.com/api/?name=${encodeURIComponent(
                                        user.get('name') || 'User'
                                    )}`}
                                    alt="User avatar"
                                />
                                <div className="text-sm font-medium text-gray-800">{user.get('name')}</div>
                                <button
                                    onClick={handleLogout}
                                    className="ml-auto text-sm font-semibold text-red-600 hover:text-red-800"
                                >
                                    Log out
                                </button>
                            </div>
                        ) : (
                            <div className="flex space-x-4">
                                <button
                                    onClick={() => router.push('/auth')}
                                    className="text-sm font-medium text-gray-800"
                                >
                                    Log in
                                </button>
                                <button
                                    onClick={() => router.push('/auth')}
                                    className="text-sm font-medium text-indigo-600"
                                >
                                    Sign up
                                </button>
                            </div>
                        )}
                    </div>



                </div>
            </DisclosurePanel>

        </Disclosure>
    );
};

