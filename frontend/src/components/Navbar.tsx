import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export function Navbar() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  function onLogout() {
    logout();
    navigate("/");
  }

  return (
    <div className="topbar">
      <div className="topbar-inner">
        <Link to="/" className="brand" aria-label="EduEssentials home">
          <span className="dot" />
          <span>EduEssentials</span>
        </Link>

        <div className="nav">
          <Link to="/">Home</Link>
          <Link to="/search">Search</Link>
          {token ? (
            <>
              <Link to="/add-book">Add Book</Link>
              <Link to="/cart">Cart</Link>
              <Link to="/profile">Profile</Link>
              <button className="btn" onClick={onLogout} type="button">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/auth">Login/Register</Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

