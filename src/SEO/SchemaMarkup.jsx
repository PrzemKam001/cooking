import { Helmet } from 'react-helmet-async';

const SchemaMarkup = () => {
  return (
    <Helmet>
      {/* 1. WebSite + SearchAction – najważniejsze */}
      <script type="application/ld+json">{`
        {
          "@context": "https://schema.org",
          "@type": "WebSite",
          "name": "CookingCrypto",
          "url": "https://cookingcrypto.org",
          "description": "Solana Coin of the Day, Lottery 11 SOL, Verified Presale Launchpad and Crypto Games",
          "potentialAction": {
            "@type": "SearchAction",
            "target": "https://cookingcrypto.org/?q={search_term_string}",
            "query-input": "required name=search_term_string"
          }
        }
      `}</script>

      {/* 2. Organization – pokazuje kto stoi za projektem */}
      <script type="application/ld+json">{`
        {
          "@context": "https://schema.org",
          "@type": "Organization",
          "name": "CookingCrypto",
          "url": "https://cookingcrypto.org",
          "logo": "https://cookingcrypto.org/logo.png",  // wrzuć swoje logo do public/
          "sameAs": [
            "https://x.com/locofanstastico",  // Twoje główne konto X
            "https://medium.com/@cookingcrypto"  // jeśli masz
          ]
        }
      `}</script>

      {/* 3. LotteryApplication – super pasuje do Twojej loterii */}
      <script type="application/ld+json">{`
        {
          "@context": "https://schema.org",
          "@type": "LotteryApplication",
          "name": "CookingCrypto Lottery",
          "applicationCategory": "GameApplication",
          "operatingSystem": "Web",
          "url": "https://cookingcrypto.org/lottery",
          "description": "Daily Solana Lottery with 11 SOL prize pool. Buy tickets for 0.01 SOL.",
          "offers": {
            "@type": "Offer",
            "price": "0.01",
            "priceCurrency": "SOL"
          }
        }
      `}</script>
    </Helmet>
  );
};

export default SchemaMarkup;