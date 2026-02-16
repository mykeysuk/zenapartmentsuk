/**
 * Zen Apartment Data
 * Stores properties and other dynamic content
 */

const properties = [
    {
        id: 7,
        title: "Modern 3-Bed Apartment",
        location: "Canary Wharf, London",
        price: "£850 pcm",
        beds: 3,
        sqft: 980,
        category: "rent",
        type: "Apartment",
        image: "assets/30 CR/1.png",
        images: ["assets/30 CR/1.png", "assets/30 CR/2.png", "assets/30 CR/3.png", "assets/30 CR/4.png"],
        features: ["Spacious Balcony", "Modern Kitchen", "Concierge", "Furnished"],
        description: "Exquisite 3-bedroom apartment featuring a spacious balcony and high-end modern interiors. Located moments from transport links.",
        longDescription: `<p>This stunning 3-bedroom apartment offers the perfect blend of luxury and convenience. Featuring a large private balcony with city views, a fully integrated modern kitchen, and spacious living areas.</p><p>Residents benefit from 24-hour concierge, Residents' Lounge, and close proximity to the Jubilee Line.</p>`,
        badge: "New"
    },
    {
        id: 8,
        title: "Luxury Dockside Residence",
        location: "Canary Wharf, London",
        price: "£850 pcm",
        beds: 3,
        sqft: 880,
        category: "rent",
        type: "Apartment",
        image: "assets/LDR/1.png",
        images: ["assets/LDR/1.png", "assets/LDR/2.png", "assets/LDR/3.png", "assets/LDR/4.png"],
        features: ["Waterfront View", "Gym & Spa", "24/7 Concierge", "Private Parking"],
        description: "An exceptional 3-bedroom residence offering panoramic water views, state-of-the-art amenities, and bespoke interiors in a prestigious dockside development.",
        longDescription: `<p>Welcome to waterfront luxury at its finest. This expansive 3-bedroom residence combines contemporary design with breathtaking views of the Royal Docks.</p><p>Residents enjoy exclusive access to a private wellness centre including a spa, gym, and swimming pool, along with a committed 24-hour concierge service.</p>`,
        badge: "Featured"
    },
    {
        id: 9,
        title: "Designer Loft - Short-Stay",
        location: "Shoreditch, London",
        price: "£3,600 pcm",
        beds: 2,
        sqft: 950,
        category: "short-stay",
        type: "Loft",
        image: "assets/AirBNB/1.png",
        images: ["assets/AirBNB/1.png", "assets/AirBNB/2.png", "assets/AirBNB/3.png", "assets/AirBNB/4.png", "assets/AirBNB/5.png", "assets/AirBNB/6.png"],
        features: ["Fully Furnished", "High-Speed WiFi", "Cleaning Service", "City Center"],
        description: "Stylish and modern loft in the heart of Shoreditch. Perfect for business travelers or weekend getaways.",
        longDescription: `<p>Experience the vibrant culture of Shoreditch in this beautifully designed loft. Featuring high ceilings, exposed brickwork, and contemporary art pieces.</p><p>Includes all modern conveniences: smart TV, Nespresso machine, and workspace. Weekly housekeeping included.</p>`,
        badge: "Superhost"
    }
];

const blogPosts = [
    {
        id: 1,
        title: "House Prices: Values To Rise As Much As 3% In 2026 – Halifax",
        date: "January 8, 2026",
        excerpt: "Halifax predicts a modest rise in house prices of between 1% and 3% in 2026, despite a slight fall in December.",
        link: "https://www.forbes.com/uk/advisor/mortgages/2026-house-price-predictions/"
    },
    {
        id: 2,
        title: "UK House Price Predictions & Forecast 2026",
        date: "December 18, 2025",
        excerpt: "Rightmove forecasts a 2% increase in new seller asking prices by the end of 2026, with improved market stability.",
        link: "https://www.rightmove.co.uk/news/articles/property-news/house-price-forecast-2026/"
    },
    {
        id: 3,
        title: "First-time buyers 'will drive 2026 sales' amid interest rate cuts",
        date: "December 31, 2025",
        excerpt: "Improving affordability and falling mortgage rates are expected to encourage first-time buyers back into the market.",
        link: "https://www.theguardian.com/money/2025/dec/31/uk-house-prices-first-time-buyers-2026-sales-interest-rate-cuts"
    },
    {
        id: 4,
        title: "UK housing market trends for 2026: What to expect",
        date: "November 24, 2025",
        excerpt: "A look at the key drivers for the 2026 market, including sustainability, remote working trends, and economic factors.",
        link: "https://www.justmortgages.co.uk/news-and-insights/uk-housing-market-trends-for-2026/"
    },
    {
        id: 5,
        title: "House price growth to beat the consensus forecast in 2026",
        date: "January 6, 2026",
        excerpt: "Capital Economics anticipates annual house price growth to accelerate to around 3.5% in Q4 2026.",
        link: "https://www.capitaleconomics.com/publications/uk-housing-market-update/house-price-growth-beat-consensus-forecast-2026"
    },
    {
        id: 6,
        title: "UK Cross Sector Outlook 2026",
        date: "January 6, 2026",
        excerpt: "Savills provides a comprehensive outlook across various UK real estate sectors for the coming year.",
        link: "https://www.savills.co.uk/insight-and-opinion/savills-news/354737/uk-cross-sector-outlook-2026"
    },
    {
        id: 7,
        title: "House prices expected to rise in 2026 after December dip",
        date: "January 8, 2026",
        excerpt: "Despite a dip at the end of 2025, the outlook for 2026 remains positive with expected price increases.",
        link: "https://www.cityam.com/house-prices-expected-to-rise-in-2026-after-december-dip/"
    },
    {
        id: 8,
        title: "A third of landlords set to sell but others will re-invest",
        date: "January 7, 2026",
        excerpt: "While some landlords are exiting, many are planning to expand their portfolios in 2026.",
        link: "https://www.landlordtoday.co.uk/breaking-news/2026/1/a-third-of-landlords-set-to-sell-but-others-will-re-invest"
    },
    {
        id: 9,
        title: "Falling mortgage rates set to 'buoy' market in 2026",
        date: "January 8, 2026",
        excerpt: "Greater certainty and cheaper borrowing costs are set to boost the property market this year.",
        link: "https://www.housingtoday.co.uk/news/falling-mortgage-rates-and-greater-certainty-set-to-buoy-market-in-2026-says-halifax/5127092.article"
    },
    {
        id: 10,
        title: "Storming end to 2025 housing market sets tone for busy start to 2026",
        date: "December 23, 2025",
        excerpt: "A strong finish to 2025 suggests a busy and active start for the UK housing market in 2026.",
        link: "https://www.propertyinvestortoday.co.uk/breaking-news/2025/12/storming-end-to-2025-housing-market-sets-tone-for-busy-start-to-2026"
    }
];

// Slider Data
const slides = [
    {
        image: "Slider/1.png",
        title: "Elegant Living Spaces",
        subtitle: "Designed for Comfort and Style",
        cta: "Find Your Home"
    },
    {
        image: "Slider/2.png",
        title: "Gourmet Kitchens",
        subtitle: "Modern Appliances and Premium Finishes",
        cta: "View Details"
    },
    {
        image: "Slider/3.png",
        title: "Restful Retreats",
        subtitle: "Spacious Bedrooms with City Views",
        cta: "Explore"
    },
    {
        image: "Slider/4.png",
        title: "Experience London Living",
        subtitle: "Premium Apartments in Prime Locations",
        cta: "View Interiors"
    },
    {
        image: "Slider/6.png",
        title: "Canary Wharf Collections",
        subtitle: "Luxury Waterfront Living Starting from £600k",
        cta: "See Features"
    },
    {
        image: "Slider/7.png",
        title: "Design & Comfort",
        subtitle: "Curated Interiors for the Modern Professional",
        cta: "View Rooms"
    }
];
