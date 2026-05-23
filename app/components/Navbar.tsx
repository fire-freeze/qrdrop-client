"use client"

import React, { useCallback, useEffect, useState } from 'react'

const Navbar = () => {
    const [scrolled, setScrolled] = useState(false)
    const handleScroll = useCallback(() => {
        setScrolled(window.scrollY > 0)
    }, [])

    useEffect(() => {
        handleScroll()
        window.addEventListener('scroll', handleScroll)
        return () => window.removeEventListener('scroll', handleScroll)
    }, [handleScroll])
    return (
        <nav
            className={`sticky top-0 left-0 w-full z-50 border-b border-gray-200 flex justify-between items-center px-6 md:px-12 lg:px-20 py-4 transition-all duration-300 ${scrolled
                ? "bg-white/60 backdrop-blur-xl shadow-sm"
                : "bg-white/20 backdrop-blur-md"
                }`}
        >
            <div className="flex items-center gap-3">
                <span className='text-xl md:text-2xl font-bold font-sans tracking-tight text-[#0051c3]'>
                    QrDrop
                </span>
            </div>
            <div className='flex gap-4'>
               
            </div>
        </nav>
    )
}

export default Navbar