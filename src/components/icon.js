const paths = {
    home: <path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"></path>,
    equipment: <><rect x="3" y="4" width="18" height="12" rx="1.5"></rect><path d="M8 20h8M12 16v4"></path></>,
    rental: <path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6M9 16h3"></path>,
    folder: <path d="M3 6h6l2 2h10v11H3z"></path>,
    users: <><circle cx="9" cy="8" r="3.5"></circle><path d="M2.5 20c0-4 3-6 6.500-6s6.500 2 6.500 6M16 4.800a3.500 3.500 0 010 6.400M18 14.500c2.200.8 3.500 2.700 3.500 5.500"></path></>,
    log: <><circle cx="12" cy="12" r="9"></circle><path d="M12 7v5l3 2"></path></>,
    exit: <path d="M9 4H4v16h5M14 8l4 4-4 4M18 12H9"></path>
}

export default function Icon({ name, className }) {
    return (
        <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>
    )
}
