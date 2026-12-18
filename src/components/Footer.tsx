import Link from "next/link";
import { FiArrowUpRight } from "react-icons/fi";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-wrap">
        <Link className="footer-mark" href="/">
          hak<span>.</span>
        </Link>
        <p>Thoughtful software, built to hold up.</p>
        <a className="footer-social" href="https://github.com/hakhant21" target="_blank" rel="noreferrer">
          GitHub <FiArrowUpRight />
        </a>
        <span>© {new Date().getFullYear()} Htet Aung Khant</span>
      </div>
    </footer>
  );
}
