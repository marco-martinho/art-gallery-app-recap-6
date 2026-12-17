import { NavLink, useMatch } from "react-router";

// Plain links, not a list: the Gallery's art list stays the only list on the page.
export default function Navigation() {
  // A period's detail page belongs to the Epoch section
  const isEpochDetail = useMatch("/art-periods/:period") !== null;

  return (
    <nav className="site-nav" aria-label="Main">
      <NavLink to="/" end>
        Spotlight
      </NavLink>
      <NavLink to="/art-pieces">Gallery</NavLink>
      <NavLink
        to="/epoch"
        className={({ isActive }) =>
          isActive || isEpochDetail ? "active" : undefined
        }
      >
        Epoch
      </NavLink>
      <NavLink to="/favorites">Favorites</NavLink>
    </nav>
  );
}
