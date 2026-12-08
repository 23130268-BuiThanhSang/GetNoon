import '../assets/scss/header.css';
import logo from '../assets/Images/logo.png';
import defaultAvatar from '../assets/Images/defaultavatar.jpg';
import {Link} from "react-router-dom";
import {useState} from "react";
import {useAppSelector} from "../redux/Hooks/hooks.tsx";
export function Header() {
    const [isLogIn, setIsLogin] = useState(() => {
        return localStorage.getItem('isLogin') === 'true';
    });

    const handleLogout = () => {
        localStorage.removeItem('isLogin');
        localStorage.removeItem('currentUser');
        setIsLogin(false);
        window.location.href = '/';
    }

    const cartItems = useAppSelector((state) => state.cart.items);

    const cartCount = cartItems.reduce(
        (total, item) => total + item.quantity,
        0
    );
    return (
        <header className="header_container">
            <Link to="/" className="button_logo">
                <img src={logo} alt="Logo" className="logo_image"/>
                <span className="logo_text">GetNoon</span>
            </Link>

            <nav className="navigation_menu">
                <Link to="/meals" className="button_product_list">Món Ăn</Link>
                <Link to= "/about" className="button_about">Giới thiệu</Link>
                <Link to="/policy" className="button_policy">Chính Sách</Link>
            </nav>
            <nav className="navigation_profile">
                <Link to="/cart" className="button_Cart">
                    <i className="fa-solid fa-cart-shopping"></i>

                    {cartCount > 0 && (
                        <span className="cart_badge">
                        {cartCount > 99 ? "99+" : cartCount}
                    </span>
                    )}
                </Link>
                {isLogIn ? (
                    // <Link to="/Profile" className="button_profile">
                    //     <img src = {defaultAvatar} alt="avatar" className="avatar_image" />
                    // </Link>
                    <>
                    <Link to="/Profile" className="button_profile">
                        <img src={defaultAvatar} alt="avatar" className="avatar_image"/>
                    </Link>
                        <button className="button_register" onClick={handleLogout}>Đăng xuất</button>
                    </>
                ) : (
                    <>
                        {/*<Link to="/Login" className="button_profile">*/}
                        {/*    <img src={defaultAvatar} alt="avatar" className="avatar_image"/>*/}
                        {/*</Link>*/}
                        <Link to="/Login" className="button_login">Đăng Nhập</Link>
                        <Link to="/Register" className="button_register"> Đăng Ký</Link>
                    </>
                )}
            </nav>
        </header>
    );
}
