const paths = {
    home: <path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"></path>,
    equipment: <><rect x="3" y="4" width="18" height="12" rx="1.5"></rect><path d="M8 20h8M12 16v4"></path></>,
    rental: <path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6M9 16h3"></path>,
    folder: <path d="M3 6h6l2 2h10v11H3z"></path>,
    users: <><circle cx="9" cy="8" r="3.5"></circle><path d="M2.5 20c0-4 3-6 6.500-6s6.500 2 6.500 6M16 4.800a3.500 3.500 0 010 6.400M18 14.500c2.200.8 3.500 2.700 3.500 5.500"></path></>,
    log: <><circle cx="12" cy="12" r="9"></circle><path d="M12 7v5l3 2"></path></>,
    search: <><circle cx="11" cy="11" r="7"></circle><path d="M16.500 16.500L21 21"></path></>,
    report: <path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6"></path>,
    plus: <path d="M12 5v14M5 12h14"></path>,
    edit: <path d="M4 20l1-4L16 5l3 3L8 19z"></path>,
    down: <path d="M6 9l6 6 6-6"></path>,
    close: <path d="M6 6l12 12M18 6L6 18"></path>,
    calendar: <><rect x="4" y="5" width="16" height="16" rx="2"></rect><path d="M4 10h16M9 3v4M15 3v4"></path></>,
    upload: <path d="M12 16V4M7 9l5-5 5 5M4 20h16"></path>,
    trash: <path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"></path>,
    swap: <path d="M4 8h14l-4-4M20 16H6l4 4"></path>,
    check: <path d="M5 12.500l4.500 4.500L19 7.500"></path>,
    place: <><path d="M12 21s7-6.200 7-11.500a7 7 0 00-14 0C5 14.800 12 21 12 21z"></path><circle cx="12" cy="9.500" r="2.500"></circle></>,
    person: <><circle cx="12" cy="8" r="4"></circle><path d="M4 20c0-4 3.500-6 8-6s8 2 8 6"></path></>,
    key: <><circle cx="8" cy="15" r="4"></circle><path d="M11 12l8-8M16 7l3 3"></path></>,
    truck: <><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"></path><circle cx="7" cy="18" r="1.800"></circle><circle cx="17" cy="18" r="1.800"></circle></>,
    shield: <><path d="M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6z"></path><path d="M9 12l2 2 4-4"></path></>,
    back: <path d="M9 14L4 9l5-5M4 9h10a6 6 0 010 12h-3"></path>,
    lock: <><rect x="5" y="11" width="14" height="9" rx="2"></rect><path d="M8 11V8a4 4 0 018 0v3"></path></>,
    eye: <><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"></path><circle cx="12" cy="12" r="3"></circle></>,
    eyeOff: <><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"></path><path d="M4 4l16 16"></path></>,
    alert: <><circle cx="12" cy="12" r="9"></circle><path d="M12 8v5M12 16.500v.01"></path></>,
    exit: <path d="M9 4H4v16h5M14 8l4 4-4 4M18 12H9"></path>
}

export default function Icon({ name, className }) {
    return (
        <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>
    )
}
