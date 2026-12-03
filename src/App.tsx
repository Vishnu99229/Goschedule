import { lazy, Suspense, useEffect } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import { ALLOW_DEV_POSES } from './dev/allowDevPoses'
import SEO from './components/SEO'
import ScrollToTop from './components/ScrollToTop'
import HomePage from './pages/HomePage'
import PrivacyPage from './pages/PrivacyPage'
import TermsPage from './pages/TermsPage'
import NotFoundPage from './pages/NotFoundPage'
import {
  HOME_DESCRIPTION,
  HOME_JSON_LD,
  HOME_KEYWORDS,
  HOME_OG_DESCRIPTION,
  HOME_OG_SITE_NAME,
  HOME_OG_TITLE,
  HOME_TITLE,
} from './constants/copy'

const DevPosesPage = ALLOW_DEV_POSES ? lazy(() => import('./pages/DevPosesPage')) : null

function HomeRoute() {
  return (
    <>
      <SEO
        title={HOME_TITLE}
        description={HOME_DESCRIPTION}
        keywords={HOME_KEYWORDS}
        ogTitle={HOME_OG_TITLE}
        ogDescription={HOME_OG_DESCRIPTION}
        ogSiteName={HOME_OG_SITE_NAME}
        canonical="https://www.goschedule.ai/"
        jsonLd={HOME_JSON_LD}
      />
      <HomePage />
    </>
  )
}

function App() {
  const { pathname } = useLocation()
  const isHome = pathname === '/'
  const isAadi = isHome || pathname === '/privacy' || pathname === '/terms'

  useEffect(() => {
    document.documentElement.classList.toggle('aadi-home', isAadi)
    return () => document.documentElement.classList.remove('aadi-home')
  }, [isAadi])

  return (
    <div className={isAadi ? 'app-shell aadi-home' : 'app-shell'}>
      <a href="#main-content" className="site-skip">Skip to content</a>
      <ScrollToTop />
      <Routes>
        {DevPosesPage ? (
          <Route
            path="/dev/poses"
            element={
              <Suspense fallback={null}>
                <DevPosesPage />
              </Suspense>
            }
          />
        ) : null}
        <Route path="/" element={<HomeRoute />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </div>
  )
}

export default App
