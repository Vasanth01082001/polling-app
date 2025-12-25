import React from 'react';
import { NavLink } from 'react-router-dom';
import {
    Vote,
    CheckCircle2,
    PlusCircle,
    List,
    Globe,
    LayoutDashboard
} from 'lucide-react';
import './Sidebar.css';

const Sidebar = () => {
    const navItems = [
        { name: 'Public Polls', path: '/public', icon: <Globe size={20} /> },
        { name: 'Voted Polls', path: '/voted', icon: <CheckCircle2 size={20} /> },
        { name: 'Created Polls', path: '/created', icon: <List size={20} /> },
        { name: 'Published Polls', path: '/published', icon: <LayoutDashboard size={20} /> },
        { name: 'Create Poll', path: '/create', icon: <PlusCircle size={20} /> },
    ];

    return (
        <aside className="sidebar">
            <div className="sidebar-logo">
                <Vote size={32} className="logo-icon" />
                <span className="logo-text">PollMaster</span>
            </div>
            <nav className="sidebar-nav">
                {navItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) =>
                            `nav-item ${isActive ? 'active' : ''}`
                        }
                    >
                        {item.icon}
                        <span>{item.name}</span>
                    </NavLink>
                ))}
            </nav>
        </aside>
    );
};

export default Sidebar;
