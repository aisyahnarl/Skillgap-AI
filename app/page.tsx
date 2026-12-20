import LandingPage from './components/landing-page';
import SplashScreen from './components/splash-screen';

const SPLASH_PREPAINT_SCRIPT = `try{if(sessionStorage.getItem('skillgap_splash_seen')==='1'||window.matchMedia('(prefers-reduced-motion: reduce)').matches){var s=document.createElement('style');s.textContent='.sg-splash-overlay{display:none!important}';document.head.appendChild(s);}}catch(e){}`;

export default function HomePage() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: SPLASH_PREPAINT_SCRIPT }} />
      <SplashScreen />
      <LandingPage />
    </>
  );
}
