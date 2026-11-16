import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { useThemeLang } from '../context/ThemeLangContext';
import { AuthContext } from '../context/AuthContext';
import './Footer.css';

// Lábléc: bemutatkozás és hivatkozások
function Footer() {
  const { t } = useThemeLang();
  const { isAdmin } = useContext(AuthContext);

  return (
    <div className="potion-footer">
      <div className="footer-content">
        <div className="footer-col footer-about">
          <h4 className="footer-title">Potion Point</h4>
          <p>{t('footer.about')}</p>
        </div>

        <div className="footer-col">
          <h5 className="footer-subtitle">{t('footer.explore')}</h5>
          <ul className="footer-links">
            <li><Link to="/termekek">{t('nav.products')}</Link></li>
            <li><Link to="/blog">{t('nav.blog')}</Link></li>
            <li><Link to="/sajat-fozet">{t('nav.builder')}</Link></li>
            <li><Link to="/kapcsolat">{t('nav.contact')}</Link></li>
          </ul>
        </div>

        <div className="footer-col">
          <h5 className="footer-subtitle">{t('footer.account')}</h5>
          <ul className="footer-links">
            <li><Link to="/rendelesek">{t('footer.myOrders')}</Link></li>
            {/* Az admin felület linkje csak adminoknak látszik */}
            {isAdmin && <li><Link to="/admin">{t('footer.admin')}</Link></li>}
          </ul>
        </div>

        <div className="footer-col">
          <h5 className="footer-subtitle">{t('footer.project')}</h5>
          <p className="footer-info">{t('footer.projectInfo')}</p>
        </div>
      </div>

      <div className="footer-bottom">
        <p>{t('footer.rights')}</p>
      </div>
    </div>
  );
}

export default Footer;
