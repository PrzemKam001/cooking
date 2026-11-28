import { Helmet } from 'react-helmet-async';
import { metaConfig } from './metaConfig';
import { useLocation } from 'react-router-dom';

const PageHelmet = () => {
  const { pathname } = useLocation();
  const pageMeta = metaConfig[pathname] || metaConfig['/'];

  return (
    <Helmet>
      <title>{pageMeta.title}</title>
      <meta name="description" content={pageMeta.description} />
      <link rel="canonical" href={pageMeta.canonical} />

      {/* Open Graph (Facebook, LinkedIn, Discord) */}
      <meta property="og:title" content={pageMeta.title} />
      <meta property="og:description" content={pageMeta.description} />
      <meta property="og:url" content={pageMeta.canonical} />
      <meta property="og:type" content="website" />
      <meta property="og:image" content="https://i.imgur.com/OcN7nxT.jpeg" />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />

      {/* Twitter / X Cards */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={pageMeta.title} />
      <meta name="twitter:description" content={pageMeta.description} />
      <meta name="twitter:image" content="https://i.imgur.com/OcN7nxT.jpeg" />
    </Helmet>
  );
};

export default PageHelmet;