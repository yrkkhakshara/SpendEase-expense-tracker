import React, { useState, useContext } from 'react';
import { HiOutlineMenu, HiOutlineX } from "react-icons/hi";
import { UserContext } from '../../context/userContext';
import SideMenu from './SideMenu';
import ThemeToggle from '../ThemeToggle';

const Navbar = ({ activeMenu }) => {
    const [openSideMenu, setOpenSideMenu] = useState(false);
    const { user } = useContext(UserContext);

    return (
        <div className="flex justify-between items-center bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 backdrop-blur-[2px] py-4 px-7 sticky top-0 z-30 shadow-sm">
            <div className="flex items-center gap-5">
                <button
                    className="block lg:hidden text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400"
                    onClick={() => setOpenSideMenu(!openSideMenu)}
                >
                    {openSideMenu ? (
                        <HiOutlineX className="text-2xl" />
                    ) : (
                        <HiOutlineMenu className="text-2xl" />
                    )}
                </button>
                
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                        <span className="text-white text-sm font-bold">SE</span>
                    </div>
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                        <span className="text-blue-600">Spend</span>
                        <span className="text-emerald-500">Ease</span>
                    </h2>
                </div>
            </div>

            <div className="flex items-center gap-4">
                <ThemeToggle />
                {user && (
                    <div className="text-sm text-gray-600 dark:text-gray-300">
                        Welcome, {user.fullName}
                    </div>
                )}
            </div>

            {openSideMenu && (
                <div className="fixed top-[73px] left-0 w-full bg-black bg-opacity-50 z-40 lg:hidden">
                    <div className="bg-white dark:bg-gray-800 w-64">
                        <SideMenu activeMenu={activeMenu} />
                    </div>
                </div>
            )}
        </div>
    );
};

export default Navbar;
