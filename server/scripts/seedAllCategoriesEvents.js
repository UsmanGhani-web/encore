import path from 'path'
import mongoose from 'mongoose'
import dotenv from 'dotenv'

dotenv.config({ path: 'server/.env' })

const categoryEventTemplates = {
  'Expo Shows': [
    {
      title: 'Global Future Mobility & EV Expo 2027',
      description: 'The premier international exposition featuring next-generation electric vehicles, hyperloop prototypes, autonomous transit drones, and smart mobility architectures.',
      coverImage: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=1200&q=85',
      venue: 'Metropolis Grand Expo Atrium',
      address: '700 Innovation Boulevard, Hall 4, Dubai, UAE',
      capacity: 4500,
      ticketPrice: 75,
      boothPrice: 1800,
      passDesign: {
        theme: 'holographic',
        badgeTitle: 'MOBILITY DELEGATE',
        sampleDelegateName: 'Marcus Vance',
        vipPrice: 199,
        delegatePrice: 75,
        customAccent: '#38BDF8',
        perks: ['Access to All 4 Mobility Pavilions', 'Autonomous Test Track Pass', 'Keynote Sessions Access'],
      },
    },
    {
      title: 'International Luxury Aerospace & Aviation Expo',
      description: 'An exclusive commercial exposition convening private aviation manufacturers, supersonic transport pioneers, executive aerospace interiors, and orbital transit developers.',
      coverImage: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=1200&q=85',
      venue: 'AeroSphere Exhibition Complex',
      address: '12 Skyway Perimeter, Geneva, Switzerland',
      capacity: 3200,
      ticketPrice: 150,
      boothPrice: 2500,
      passDesign: {
        theme: 'luxury',
        badgeTitle: 'AEROSPACE VIP',
        sampleDelegateName: 'Elena Rostova',
        vipPrice: 350,
        delegatePrice: 150,
        customAccent: '#DF9638',
        perks: ['VIP Static Aircraft Display Access', 'Executive Aerospace Lounge', 'Gala Dinner Invitation'],
      },
    },
  ],
  'Concerts': [
    {
      title: 'Symphony Under the Stars: Philharmonic Gala',
      description: 'An enchanting open-air orchestral evening featuring world-renowned virtuosos performing classical masterpieces, modern cinematic scores, and acoustic spatial performances.',
      coverImage: 'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?w=1200&q=85',
      venue: 'The Obsidian Amphitheatre',
      address: '88 Orchestra Parkway, Vienna, Austria',
      capacity: 2800,
      ticketPrice: 85,
      boothPrice: 0,
      passDesign: {
        theme: 'minimal',
        badgeTitle: 'PHILHARMONIC GUEST',
        sampleDelegateName: 'Julian Sterling',
        vipPrice: 220,
        delegatePrice: 85,
        customAccent: '#E5DAC8',
        perks: ['Premium Orchestra Seating', 'Pre-Concert Wine Reception', 'Commemorative Vinyl & Booklet'],
      },
    },
    {
      title: 'Neon Horizons Electronic & Spatial Sound Experience',
      description: 'An immersive multi-sensory electronic music showcase featuring modular synthesizers, spatial audio domes, and bespoke audiovisual generative art installations.',
      coverImage: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=1200&q=85',
      venue: 'Pulse Cyber Dome',
      address: '104 Neon Way, Berlin, Germany',
      capacity: 3500,
      ticketPrice: 65,
      boothPrice: 0,
      passDesign: {
        theme: 'cyberpunk',
        badgeTitle: 'SYNTHESIS ALL-ACCESS',
        sampleDelegateName: 'Kaelen Thorne',
        vipPrice: 175,
        delegatePrice: 65,
        customAccent: '#10B981',
        perks: ['Backstage Soundstage Access', 'Spatial Dome VIP Deck', 'Exclusive Artist Meet & Greet'],
      },
    },
  ],
  'Wedding': [
    {
      title: 'Couture Bridal & Destination Wedding Showcase',
      description: 'The pinnacle luxury bridal exhibition curating haute couture gowns, artisanal jewelry, heritage floral architects, and international destination venue concierges.',
      coverImage: '/public/wedding-cover.jfif',
      venue: 'Grand Palais Glass Rotunda',
      address: '45 Avenue Montaigne, Paris, France',
      capacity: 1800,
      ticketPrice: 45,
      boothPrice: 1200,
      passDesign: {
        theme: 'luxury',
        badgeTitle: 'COUTURE BRIDAL PASS',
        sampleDelegateName: 'Camille Laurent',
        vipPrice: 140,
        delegatePrice: 45,
        customAccent: '#DF9638',
        perks: ['Front-Row Runway Access', 'Private Champagne Tasting', 'Luxury Concierge Gift Bag'],
      },
    },
    {
      title: 'Royal Tuscan Estate Wedding Experience',
      description: 'An invitation-tier experiential weekend for couples and planners exploring historic villas, vineyard reception architecture, and luxury banquet curations in Tuscany.',
      coverImage: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=1200&q=85',
      venue: 'Villa Medicea di Lilliano',
      address: 'Via Lilliano e Meoli 82, Florence, Italy',
      capacity: 650,
      ticketPrice: 120,
      boothPrice: 1500,
      passDesign: {
        theme: 'minimal',
        badgeTitle: 'ESTATE GUEST',
        sampleDelegateName: 'Leonardo Rossi',
        vipPrice: 280,
        delegatePrice: 120,
        customAccent: '#DF9638',
        perks: ['Private Estate Tour', 'Artisanal Italian Dinner', 'Exclusive Wedding Designer Consult'],
      },
    },
  ],
  'Trades Event': [
    {
      title: 'Global High-Precision Manufacturing & Tooling Summit',
      description: 'Industrial machinery, automated additive manufacturing, titanium alloy precision robotics, and smart factory connectivity systems for heavy engineering.',
      coverImage: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=1200&q=85',
      venue: 'Messe Frankfurt Industrial Center',
      address: 'Ludwig-Erhard-Anlage 1, Frankfurt, Germany',
      capacity: 3800,
      ticketPrice: 90,
      boothPrice: 2100,
      passDesign: {
        theme: 'luxury',
        badgeTitle: 'ENGINEERING BADGE',
        sampleDelegateName: 'Stefan Krause',
        vipPrice: 220,
        delegatePrice: 90,
        customAccent: '#38BDF8',
        perks: ['Machinery Demonstration Hall Pass', 'B2B Trade Matchmaking', 'Engineering Standards Keynote'],
      },
    },
    {
      title: 'International Timber & Sustainable Construction Trades Fair',
      description: 'Showcasing mass timber, engineered laminates, carbon-negative building materials, and modern fabrication systems for architects and master craftsmen.',
      coverImage: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=1200&q=85',
      venue: 'Nordic Timber Expo Hall',
      address: 'Mässvägen 1, Stockholm, Sweden',
      capacity: 2200,
      ticketPrice: 60,
      boothPrice: 1400,
      passDesign: {
        theme: 'minimal',
        badgeTitle: 'TRADES DELEGATE',
        sampleDelegateName: 'Astrid Lindholm',
        vipPrice: 150,
        delegatePrice: 60,
        customAccent: '#10B981',
        perks: ['Master Craftsman Workshop Pass', 'Material Sample Archive Access', 'B2B Contracting Lounge'],
      },
    },
  ],
  'Corporate and Business Events': [
    {
      title: 'Sovereign Capital & Enterprise Leadership Summit',
      description: 'An elite executive conclave of Fortune 100 leaders, institutional allocators, and corporate directors exploring global expansion, governance, and capital allocation.',
      coverImage: 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?w=1200&q=85',
      venue: 'The Zenith Executive Tower',
      address: '1 Canada Square, Canary Wharf, London, UK',
      capacity: 1200,
      ticketPrice: 250,
      boothPrice: 3500,
      passDesign: {
        theme: 'luxury',
        badgeTitle: 'EXECUTIVE BADGE',
        sampleDelegateName: 'Arthur Sterling',
        vipPrice: 500,
        delegatePrice: 250,
        customAccent: '#DF9638',
        perks: ['Closed-Door Roundtable Access', 'Private Boardroom Sessions', 'Annual Macroeconomic Dossier'],
      },
    },
    {
      title: 'Enterprise AI Transformation Conference 2027',
      description: 'Strategic frameworks for enterprise-scale artificial intelligence integration, proprietary data sovereignty, agentic automation, and executive digital transformation.',
      coverImage: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200&q=85',
      venue: 'Silicon Atrium Conference Centre',
      address: '500 Howard Street, San Francisco, CA, USA',
      capacity: 2400,
      ticketPrice: 180,
      boothPrice: 2800,
      passDesign: {
        theme: 'cyberpunk',
        badgeTitle: 'ENTERPRISE TECH PASS',
        sampleDelegateName: 'Danielle Chen',
        vipPrice: 380,
        delegatePrice: 180,
        customAccent: '#0F5A6E',
        perks: ['Keynote Stream & Workshops', 'Executive Tech Networking', 'C-Suite Luncheon Access'],
      },
    },
  ],
  'Social and Personal Events': [
    {
      title: 'The Solstice Masquerade Ball & Charity Gala',
      description: 'A black-tie evening of masked elegance, theatrical performances, live jazz ensembles, and philanthropic auction benefiting global architectural heritage preservation.',
      coverImage: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=1200&q=85',
      venue: 'Venetian Marble Ballroom',
      address: 'Piazza San Marco 14, Venice, Italy',
      capacity: 800,
      ticketPrice: 150,
      boothPrice: 0,
      passDesign: {
        theme: 'luxury',
        badgeTitle: 'GALA PATRON',
        sampleDelegateName: 'Countess Alessandra',
        vipPrice: 350,
        delegatePrice: 150,
        customAccent: '#DF9638',
        perks: ['Gala Dinner by Michelin Chefs', 'Private Balcony Champagne Service', 'Charity Auction Catalog'],
      },
    },
    {
      title: 'Culinary Heritage & Natural Wine Festival',
      description: 'A celebration of farm-to-table gastronomy, rare natural vintages, masterclasses with celebrated sommeliers, and open-air fire cooking feasts.',
      coverImage: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1200&q=85',
      venue: 'Château de Montmirail',
      address: 'Route des Vins, Bordeaux, France',
      capacity: 1500,
      ticketPrice: 60,
      boothPrice: 900,
      passDesign: {
        theme: 'minimal',
        badgeTitle: 'SOMMELIER PASS',
        sampleDelegateName: 'Pierre Dupond',
        vipPrice: 140,
        delegatePrice: 60,
        customAccent: '#DF9638',
        perks: ['Unlimited Tasting Flight', 'Sommelier Masterclass Access', 'Artisanal Cheese Pairing Board'],
      },
    },
  ],
  'Virtual and Hybrid Events': [
    {
      title: 'Global Virtual Metaverse & Spatial Web Conclave',
      description: 'An international hybrid summit streaming across 4 continents featuring live volumetric presentations, VR networking suites, and WebXR architectural showcases.',
      coverImage: 'https://images.unsplash.com/photo-1535223289827-42f1e9919769?w=1200&q=85',
      venue: 'Aura Holographic Studio & Global Stream',
      address: 'Tokyo Digital Hub, Shibuya, Tokyo, Japan',
      capacity: 10000,
      ticketPrice: 35,
      boothPrice: 1100,
      passDesign: {
        theme: 'holographic',
        badgeTitle: 'HYBRID ACCESS',
        sampleDelegateName: 'Kenji Takahashi',
        vipPrice: 95,
        delegatePrice: 35,
        customAccent: '#38BDF8',
        perks: ['4K Ultra-Low Latency Stream', 'VR Spatial Avatar Room Access', 'Full Keynote Replay Vault'],
      },
    },
    {
      title: 'Decentralized Intelligence & Agentic AI Live Summit',
      description: 'A dual-format hybrid conference examining autonomous AI agent swarms, verifiable cryptography, decentralized compute clusters, and algorithmic governance.',
      coverImage: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=1200&q=85',
      venue: 'Zurich Tech Atrium & Webcast Portal',
      address: 'Hardturmstrasse 161, Zurich, Switzerland',
      capacity: 8500,
      ticketPrice: 40,
      boothPrice: 1200,
      passDesign: {
        theme: 'cyberpunk',
        badgeTitle: 'VIRTUAL DELEGATE',
        sampleDelegateName: 'Nadia Solis',
        vipPrice: 110,
        delegatePrice: 40,
        customAccent: '#10B981',
        perks: ['Interactive Q&A Access', 'Breakout Workshops In Virtual Rooms', 'Digital Certificate of Attendance'],
      },
    },
  ],
  'Technology': [
    {
      title: 'DevWorld 2027: Next-Generation Computing Summit',
      description: 'The definitive gathering for distributed systems engineers, quantum computing researchers, and systems architects building high-reliability software infrastructure.',
      coverImage: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&q=85',
      venue: 'The Obsidian Grand Dome, Expo Centre',
      address: 'Dubai World Trade Centre, Hall 1-3, Dubai, UAE',
      capacity: 5000,
      ticketPrice: 120,
      boothPrice: 2200,
      passDesign: {
        theme: 'cyberpunk',
        badgeTitle: 'DEVWORLD ENGINEER',
        sampleDelegateName: 'Devon Miller',
        vipPrice: 299,
        delegatePrice: 120,
        customAccent: '#DF9638',
        perks: ['All Keynotes & Technical Tracks', 'Hands-on Quantum Labs', 'Networking Banquet'],
      },
    },
    {
      title: 'Quantum Horizon & Optical Computing Conference',
      description: 'Presenting break-through room-temperature qubits, photonic processors, quantum key distribution, and cryogenic systems engineering.',
      coverImage: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200&q=85',
      venue: 'MIT Media Lab & Kresge Auditorium',
      address: '77 Massachusetts Avenue, Cambridge, MA, USA',
      capacity: 1800,
      ticketPrice: 140,
      boothPrice: 2600,
      passDesign: {
        theme: 'holographic',
        badgeTitle: 'QUANTUM RESEARCHER',
        sampleDelegateName: 'Dr. Aris Thorne',
        vipPrice: 320,
        delegatePrice: 140,
        customAccent: '#38BDF8',
        perks: ['Research Paper Proceedings', 'Photonic Lab Tours', 'Faculty Dinner Access'],
      },
    },
  ],
  'Business': [
    {
      title: 'Global M&A & Private Equity Leadership Forum',
      description: 'Top-tier institutional asset managers, private equity partners, and corporate dealmakers analyze cross-border acquisitions and distressed debt restructurings.',
      coverImage: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200&q=85',
      venue: 'Waldorf Astoria Grand Ballroom',
      address: '301 Park Avenue, New York, NY, USA',
      capacity: 1400,
      ticketPrice: 280,
      boothPrice: 3800,
      passDesign: {
        theme: 'luxury',
        badgeTitle: 'MANAGING DIRECTOR',
        sampleDelegateName: 'Victoria Hastings',
        vipPrice: 550,
        delegatePrice: 280,
        customAccent: '#DF9638',
        perks: ['Private Dealmaking Suites', 'M&A Outlook Dossier', 'VIP Welcome Reception'],
      },
    },
    {
      title: 'Global Family Office & Wealth Preservation Conclave',
      description: 'Convening multi-generational family offices, sovereign wealth directors, and asset trustees for confidential sessions on estate structuring and philanthropic foundations.',
      coverImage: 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=1200&q=85',
      venue: 'Badrutt’s Palace Executive Salons',
      address: 'Via Serlas 27, St. Moritz, Switzerland',
      capacity: 750,
      ticketPrice: 350,
      boothPrice: 4500,
      passDesign: {
        theme: 'luxury',
        badgeTitle: 'TRUSTEE VIP',
        sampleDelegateName: 'Henrik von Berg',
        vipPrice: 650,
        delegatePrice: 350,
        customAccent: '#DF9638',
        perks: ['Chalet Networking Retreat', 'Confidential Wealth Panel', 'Private Alpine Gala'],
      },
    },
  ],
  'Trade Show': [
    {
      title: 'International Luxury Horology & Timepiece Fair',
      description: 'The world’s most prestigious watchmakers, independent master horologists, and complications ateliers showcasing rare tourbillons and minute repeaters.',
      coverImage: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=1200&q=85',
      venue: 'Palais des Expositions de Genève',
      address: 'Route François-Peyrot 30, Le Grand-Saconnex, Switzerland',
      capacity: 3200,
      ticketPrice: 95,
      boothPrice: 3100,
      passDesign: {
        theme: 'luxury',
        badgeTitle: 'HOROLOGY COLLECTOR',
        sampleDelegateName: 'Maximilien Dupont',
        vipPrice: 250,
        delegatePrice: 95,
        customAccent: '#DF9638',
        perks: ['Private Salon Appointments', 'Independent Watchmakers Lounge', 'Horological Compendium Catalog'],
      },
    },
    {
      title: 'DesignX: International Industrial & Interior Architecture Expo',
      description: 'Furniture designers, acoustic architects, lighting engineers, and avant-garde interior artisans exhibiting cutting-edge commercial and residential installations.',
      coverImage: 'https://images.unsplash.com/photo-1511578314322-379afb476865?w=1200&q=85',
      venue: 'Fiera Milano Exhibition Center',
      address: 'Strada Statale Sempione 28, Milan, Italy',
      capacity: 4000,
      ticketPrice: 60,
      boothPrice: 1900,
      passDesign: {
        theme: 'minimal',
        badgeTitle: 'DESIGNER ALL-ACCESS',
        sampleDelegateName: 'Matteo Moretti',
        vipPrice: 160,
        delegatePrice: 60,
        customAccent: '#E5DAC8',
        perks: ['All 8 Design Halls Access', 'Milan Design Night Invitations', 'Digital Material Sample Index'],
      },
    },
  ],
  'Conference': [
    {
      title: 'International Applied Artificial Intelligence Conference 2027',
      description: 'The premier scientific conference uniting deep learning pioneers, neuromorphic hardware architects, and ethical alignment researchers from leading laboratories.',
      coverImage: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=1200&q=85',
      venue: 'Palais des Congrès de Paris',
      address: '2 Place de la Porte Maillot, Paris, France',
      capacity: 3500,
      ticketPrice: 130,
      boothPrice: 2400,
      passDesign: {
        theme: 'cyberpunk',
        badgeTitle: 'CONFERENCE RESEARCHER',
        sampleDelegateName: 'Sophia Vane',
        vipPrice: 310,
        delegatePrice: 130,
        customAccent: '#38BDF8',
        perks: ['Scientific Proceedings & Workshops', 'Poster Session Admission', 'Networking Dinner'],
      },
    },
    {
      title: 'Global Cybersecurity & Cryptographic Systems Summit',
      description: 'Zero-day vulnerability researchers, sovereign intelligence directors, and post-quantum cryptographers analyzing infrastructure defense and cryptographic primitives.',
      coverImage: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=1200&q=85',
      venue: 'The Cyber Atrium Arena',
      address: '100 Cyber Highway, Reston, VA, USA',
      capacity: 2800,
      ticketPrice: 150,
      boothPrice: 2700,
      passDesign: {
        theme: 'cyberpunk',
        badgeTitle: 'CYBER SECURITY BADGE',
        sampleDelegateName: 'Gareth Vance',
        vipPrice: 340,
        delegatePrice: 150,
        customAccent: '#DF9638',
        perks: ['Red Team Lab Demonstrations', 'Zero-Day Research Briefings', 'Encrypted Commemorative Token'],
      },
    },
  ],
  'Finance': [
    {
      title: 'Global FinTech & Institutional Digital Assets Expo',
      description: 'High-frequency trading networks, real-time cross-border settlements, sovereign currency digital rails, and institutional custody architectures.',
      coverImage: 'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=1200&q=85',
      venue: 'The Zenith Pinnacle Arena',
      address: 'London Stock Exchange Plaza, Paternoster Square, London, UK',
      capacity: 3600,
      ticketPrice: 120,
      boothPrice: 2800,
      passDesign: {
        theme: 'luxury',
        badgeTitle: 'FINTECH DELEGATE',
        sampleDelegateName: 'Claire Abernathy',
        vipPrice: 280,
        delegatePrice: 120,
        customAccent: '#DF9638',
        perks: ['Algorithmic Trading Stage Pass', 'Private Institutional Lounge', 'Fintech Investor Pitch Day'],
      },
    },
    {
      title: 'World Macroeconomic & Central Banking Forum',
      description: 'Central bank governors, chief economists, and sovereign reserve managers examining inflation targeting, interest rate policies, and multilateral fiscal frameworks.',
      coverImage: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=1200&q=85',
      venue: 'Hôtel des Bergues Executive Rotunda',
      address: '33 Quai des Bergues, Geneva, Switzerland',
      capacity: 900,
      ticketPrice: 300,
      boothPrice: 4200,
      passDesign: {
        theme: 'luxury',
        badgeTitle: 'CENTRAL BANKING FELLOW',
        sampleDelegateName: 'Dr. Wolfgang Meyer',
        vipPrice: 600,
        delegatePrice: 300,
        customAccent: '#DF9638',
        perks: ['Governor Plenary Session Access', 'Macro Risk Briefing Dossier', 'Official State Dinner'],
      },
    },
  ],
  'Healthcare': [
    {
      title: 'World Precision Oncology & Genomic Medicine Summit',
      description: 'Clinical trial investigators, genomic sequencers, and immunotherapy researchers reviewing breakthrough targeted oncology protocols and CRISPR therapies.',
      coverImage: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=1200&q=85',
      venue: 'Swiss MedTech Science Center',
      address: 'Klingelbergstrasse 50, Basel, Switzerland',
      capacity: 2200,
      ticketPrice: 110,
      boothPrice: 2100,
      passDesign: {
        theme: 'minimal',
        badgeTitle: 'CLINICAL FELLOW',
        sampleDelegateName: 'Dr. Evelyn Morales',
        vipPrice: 270,
        delegatePrice: 110,
        customAccent: '#38BDF8',
        perks: ['Clinical Trial Proceedings', 'Genomic Lab Symposium Pass', 'Accredited CME Credits'],
      },
    },
    {
      title: 'Global Longevity & Cellular Regeneration Conference',
      description: 'Anti-aging biotechnology, cellular senescence therapeutics, mitochondrial rejuvenation, and regenerative stem cell applications in clinical trials.',
      coverImage: 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=1200&q=85',
      venue: 'Bayfront Medical Innovation Pavilion',
      address: '10 Bayfront Avenue, Singapore',
      capacity: 1900,
      ticketPrice: 125,
      boothPrice: 2300,
      passDesign: {
        theme: 'luxury',
        badgeTitle: 'LONGEVITY RESEARCHER',
        sampleDelegateName: 'Dr. Raymond Kim',
        vipPrice: 310,
        delegatePrice: 125,
        customAccent: '#10B981',
        perks: ['Biotech Investor Pitch Sessions', 'Cellular Biology Workshop', 'Longevity Gala Dinner'],
      },
    },
  ],
  'Education': [
    {
      title: 'Future of Higher Education & Global University Summit',
      description: 'University chancellors, provosts, and digital curriculum architects discussing adaptive learning platforms, cross-border degree recognition, and academic research funding.',
      coverImage: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=1200&q=85',
      venue: 'Oxford Examination Schools & Sheldonian Theatre',
      address: '75-81 High Street, Oxford, UK',
      capacity: 1600,
      ticketPrice: 80,
      boothPrice: 1500,
      passDesign: {
        theme: 'minimal',
        badgeTitle: 'ACADEMIC DELEGATE',
        sampleDelegateName: 'Prof. Alistair Finch',
        vipPrice: 200,
        delegatePrice: 80,
        customAccent: '#DF9638',
        perks: ['Full Session & Track Pass', 'Oxford College High Table Dinner', 'Academic Publishing Workshop'],
      },
    },
    {
      title: 'EdTech Next: Interactive Cognitive Learning Expo',
      description: 'Showcasing spatial computing classrooms, AI-driven personal tutors, neural feedback study tools, and gamified STEM learning architectures.',
      coverImage: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?w=1200&q=85',
      venue: 'Stockholm Waterfront Congress Centre',
      address: 'Nils Ericsons Plan 4, Stockholm, Sweden',
      capacity: 2600,
      ticketPrice: 70,
      boothPrice: 1600,
      passDesign: {
        theme: 'holographic',
        badgeTitle: 'EDTECH INNOVATOR',
        sampleDelegateName: 'Freja Nygren',
        vipPrice: 175,
        delegatePrice: 70,
        customAccent: '#38BDF8',
        perks: ['Classroom Hardware Test Suites', 'Investor Showcase Admission', 'Accredited Educator Badge'],
      },
    },
  ],
  'Architecture': [
    {
      title: 'Parametric Design & Avant-Garde Architecture Biennale',
      description: 'Pritzker-winning architects, computational facade engineers, and structural sculptors debating parametric modeling, kinetic structures, and zero-carbon urbanism.',
      coverImage: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?w=1200&q=85',
      venue: 'Aura Innovation Pavilion',
      address: 'Marina Bay Waterfront Promenade, Singapore',
      capacity: 2500,
      ticketPrice: 95,
      boothPrice: 1950,
      passDesign: {
        theme: 'minimal',
        badgeTitle: 'ARCHITECT PASS',
        sampleDelegateName: 'Renata Belmonte',
        vipPrice: 240,
        delegatePrice: 95,
        customAccent: '#E5DAC8',
        perks: ['Architectural Pavilion Access', 'Parametric Studio Tour', 'Exhibition Monographs Book'],
      },
    },
    {
      title: 'Subterranean & Vertical Megastructures Symposium',
      description: 'Engineering super-tall towers, hyper-dense vertical cities, transit hub integration, and geothermal structural resilience in earthquake zones.',
      coverImage: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200&q=85',
      venue: 'Tokyo Midtown Hall & Conference Center',
      address: '9-7-1 Akasaka, Minato-ku, Tokyo, Japan',
      capacity: 2100,
      ticketPrice: 110,
      boothPrice: 2200,
      passDesign: {
        theme: 'luxury',
        badgeTitle: 'STRUCTURAL FELLOW',
        sampleDelegateName: 'Daiki Sato',
        vipPrice: 260,
        delegatePrice: 110,
        customAccent: '#DF9638',
        perks: ['Megastructure Blueprint Archive', 'Tokyo Skyscraper Foundation Tour', 'Engineering Gala Banquet'],
      },
    },
  ],
  'Fashion': [
    {
      title: 'Milan Haute Couture & Sustainable Textiles Week',
      description: 'Runway collections from heritage luxury fashion houses, circular bio-textiles, laboratory-grown silk, and zero-waste pattern-making ateliers.',
      coverImage: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=1200&q=85',
      venue: 'Palazzo Reale Sala delle Cariatidi',
      address: 'Piazza del Duomo 12, Milan, Italy',
      capacity: 1500,
      ticketPrice: 180,
      boothPrice: 2900,
      passDesign: {
        theme: 'luxury',
        badgeTitle: 'HAUTE COUTURE VIP',
        sampleDelegateName: 'Gisèle Martin',
        vipPrice: 420,
        delegatePrice: 180,
        customAccent: '#DF9638',
        perks: ['Front-Row Runway Access', 'Backstage Atelier Access', 'Official Lookbook Collection'],
      },
    },
    {
      title: 'London Digital Fashion & Wearable Tech Showcase',
      description: 'Where high fashion converges with generative 3D garments, augmented reality mirrors, smart conductive textiles, and digital luxury asset authentication.',
      coverImage: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?w=1200&q=85',
      venue: 'Somerset House Courtyard & Embankment Galleries',
      address: 'Strand, London, UK',
      capacity: 2200,
      ticketPrice: 85,
      boothPrice: 1700,
      passDesign: {
        theme: 'cyberpunk',
        badgeTitle: 'DIGITAL FASHIONISTA',
        sampleDelegateName: 'Jasper King',
        vipPrice: 210,
        delegatePrice: 85,
        customAccent: '#10B981',
        perks: ['AR Wardrobe Try-On Suites', 'Designer Tech Panel Access', 'Digital Wearable Airdrop'],
      },
    },
  ],
  'Music': [
    {
      title: 'Global Sonic Arts & Experimental Composition Festival',
      description: 'Aural spatializations, modular analogue synthesis, avant-garde chamber quartets, and psychoacoustic soundscapes in a dedicated acoustically calibrated hall.',
      coverImage: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=1200&q=85',
      venue: 'Elbphilharmonie Grand Hall',
      address: 'Platz der Deutschen Einheit 4, Hamburg, Germany',
      capacity: 2100,
      ticketPrice: 75,
      boothPrice: 0,
      passDesign: {
        theme: 'minimal',
        badgeTitle: 'SONIC ARTIST PASS',
        sampleDelegateName: 'Felix Richter',
        vipPrice: 185,
        delegatePrice: 75,
        customAccent: '#E5DAC8',
        perks: ['Acoustic Hall Master Seats', 'Artist Masterclasses', 'High-Res Audio Download Code'],
      },
    },
    {
      title: 'International Jazz & Improvised Music Summit',
      description: 'Virtuosic jazz improvisers, Latin brass ensembles, and neo-soul collectives performing live jam sessions, masterclasses, and midnight jazz clubs.',
      coverImage: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=1200&q=85',
      venue: 'Blue Note Atrium Hall',
      address: '131 West 3rd Street, New York, NY, USA',
      capacity: 1200,
      ticketPrice: 65,
      boothPrice: 0,
      passDesign: {
        theme: 'luxury',
        badgeTitle: 'JAZZ PATRON',
        sampleDelegateName: 'Miles Montgomery',
        vipPrice: 160,
        delegatePrice: 65,
        customAccent: '#DF9638',
        perks: ['Reserved Front-Table Seating', 'Midnight Jam Session Entry', 'Commemorative Print Poster'],
      },
    },
  ],
  'Sports': [
    {
      title: 'Elite Athletic Performance & Biomechanics Summit',
      description: 'Olympic conditioning specialists, biometric sensor researchers, and sports medicine physicians reviewing VO2 kinetics, recovery hyperbarics, and neural reflex training.',
      coverImage: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=1200&q=85',
      venue: 'Olympic Training Park Complex',
      address: 'Spiridon-Louis-Ring 21, Munich, Germany',
      capacity: 2500,
      ticketPrice: 90,
      boothPrice: 1800,
      passDesign: {
        theme: 'minimal',
        badgeTitle: 'PERFORMANCE COACH',
        sampleDelegateName: 'Coach Travis Miller',
        vipPrice: 220,
        delegatePrice: 90,
        customAccent: '#10B981',
        perks: ['Biomechanics Lab Access', 'Recovery Technology Demonstrations', 'Sports Science Compendium'],
      },
    },
    {
      title: 'International Formula Racing & Aerodynamics Conclave',
      description: 'Aerodynamic wind-tunnel specialists, telemetry data engineers, and motorsport team principals discussing ground-effect engineering and hybrid turbo powertrains.',
      coverImage: 'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?w=1200&q=85',
      venue: 'Silverstone Wing Exhibition Complex',
      address: 'Towcester, Northamptonshire, UK',
      capacity: 3400,
      ticketPrice: 135,
      boothPrice: 2600,
      passDesign: {
        theme: 'luxury',
        badgeTitle: 'PADDOCK PASS',
        sampleDelegateName: 'Christian Walker',
        vipPrice: 320,
        delegatePrice: 135,
        customAccent: '#DF9638',
        perks: ['Pit Lane Walkway Access', 'Aerodynamics Wind Tunnel Tour', 'Motorsport VIP Lounge'],
      },
    },
  ],
  'Sustainability': [
    {
      title: 'Global Carbon Capture & Planetary Rewilding Summit',
      description: 'Direct air capture technology, regenerative coastal mangrove sequestration, satellite ecosystem monitoring, and carbon credit auditing standards.',
      coverImage: 'https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?w=1200&q=85',
      venue: 'Nordic CleanTech Pavilion',
      address: 'Ørestads Boulevard 108, Copenhagen, Denmark',
      capacity: 2800,
      ticketPrice: 75,
      boothPrice: 1600,
      passDesign: {
        theme: 'minimal',
        badgeTitle: 'CLIMATE FELLOW',
        sampleDelegateName: 'Ingrid Larsen',
        vipPrice: 185,
        delegatePrice: 75,
        customAccent: '#10B981',
        perks: ['CleanTech Demonstrations Access', 'Carbon Offset Certificate Included', 'ESG Framework Dossier'],
      },
    },
    {
      title: 'Circular Economy & Bio-Polymer Engineering Expo',
      description: 'Industrial compostable polymers, agricultural waste upcycling, cradle-to-cradle consumer goods supply chains, and zero-landfill manufacturing plants.',
      coverImage: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=1200&q=85',
      venue: 'The EcoSphere Arena',
      address: 'Science Park 400, Amsterdam, Netherlands',
      capacity: 2300,
      ticketPrice: 65,
      boothPrice: 1400,
      passDesign: {
        theme: 'minimal',
        badgeTitle: 'CIRCULARITY DELEGATE',
        sampleDelegateName: 'Daan van Dijk',
        vipPrice: 160,
        delegatePrice: 65,
        customAccent: '#10B981',
        perks: ['Bio-Materials Testing Suite', 'Green Supply Chain Workshop', 'Eco-Packaging Showcase'],
      },
    },
  ],
  'Style Awards': [
    {
      title: 'Encore Global Luxury Design & Style Honors 2027',
      description: 'The definitive annual black-tie award ceremony honoring world leaders in architectural excellence, haute horology, fine jewelry design, and bespoke creative vision.',
      coverImage: 'https://images.unsplash.com/photo-1511578314322-379afb476865?w=1200&q=85',
      venue: 'The Grand Zenith Opera House',
      address: '25 Boulevard de la Madeleine, Monaco',
      capacity: 1100,
      ticketPrice: 200,
      boothPrice: 0,
      passDesign: {
        theme: 'luxury',
        badgeTitle: 'HONORS VIP LAUREATE',
        sampleDelegateName: 'Lady Genevieve Moore',
        vipPrice: 500,
        delegatePrice: 200,
        customAccent: '#DF9638',
        perks: ['Red Carpet Arrival & Photo Call', 'Five-Course Gala Dinner', 'After-Party at Yacht Club de Monaco'],
      },
    },
    {
      title: 'International Creative Direction & Brand Aesthetics Awards',
      description: 'Celebrating visionary art directors, brand identity masters, spatial visual designers, and editorial cinematographers shaping contemporary visual culture.',
      coverImage: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=1200&q=85',
      venue: 'SoHo Design Atrium & Ballroom',
      address: '56 Mercer Street, New York, NY, USA',
      capacity: 950,
      ticketPrice: 175,
      boothPrice: 0,
      passDesign: {
        theme: 'luxury',
        badgeTitle: 'AESTHETICS NOMINEE',
        sampleDelegateName: 'Sebastian Sterling',
        vipPrice: 380,
        delegatePrice: 175,
        customAccent: '#DF9638',
        perks: ['Awards Presentation Ceremony', 'Cocktail Reception with Jury', 'Annual Style Monograph Annual'],
      },
    },
  ],
}

function slugify(text) {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w-]+/g, '')
    .replace(/--+/g, '-')
}

async function run() {
  await mongoose.connect(process.env.MONGO_URI)
  const db = mongoose.connection.db

  console.log('--- Seeding 2 events per category ---')
  const categories = await db.collection('categories').find().toArray()
  console.log(`Found ${categories.length} categories in database.`)

  // Find an approved active organizer
  const organizer = await db.collection('users').findOne({
    role: 'organizer',
    accountStatus: 'active',
    organizerStatus: 'approved',
  })

  if (!organizer) {
    console.error('No active approved organizer found to own events.')
    process.exit(1)
  }

  console.log(`Using approved organizer: ${organizer.name} (${organizer._id})`)

  let createdCount = 0

  for (const cat of categories) {
    const catName = cat.name
    const existing = await db.collection('events').find({ category: catName }).toArray()
    const needed = Math.max(0, 2 - existing.length)
    console.log(`Category "${catName}": has ${existing.length} events, needs ${needed}`)

    if (needed > 0) {
      const templates = categoryEventTemplates[catName] || []
      for (let i = 0; i < needed; i++) {
        const tmpl = templates[i] || {
          title: `${catName} Global Summit 2027 ${i + 1}`,
          description: `An extraordinary showcase and conference dedicated to ${catName}, featuring premier keynotes, exhibitions, and networking opportunities.`,
          coverImage: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&q=85',
          venue: 'Encore Luxury Central Arena',
          address: '100 Grand Boulevard, City Center',
          capacity: 2500,
          ticketPrice: 99,
          boothPrice: 1500,
          passDesign: {
            theme: 'luxury',
            badgeTitle: `${catName.toUpperCase()} PASS`,
            sampleDelegateName: 'Alex Rivera',
            vipPrice: 250,
            delegatePrice: 99,
            customAccent: '#DF9638',
            perks: ['Full Event Access', 'Digital Pass Credential', 'Exhibition Floor Entry'],
          },
        }

        const baseSlug = slugify(tmpl.title)
        let uniqueSlug = baseSlug
        let count = 1
        while (await db.collection('events').findOne({ slug: uniqueSlug })) {
          uniqueSlug = `${baseSlug}-${count++}`
        }

        const now = new Date()
        const startMonthOffset = ((cat._id.toString().charCodeAt(0) + i * 3) % 10) + 1
        const startDate = new Date(now.getFullYear(), now.getMonth() + startMonthOffset, 15 + i * 2, 9, 0, 0)
        const endDate = new Date(startDate.getTime() + 3 * 24 * 60 * 60 * 1000)

        const doc = {
          title: tmpl.title,
          slug: uniqueSlug,
          description: tmpl.description,
          category: catName,
          coverImage: tmpl.coverImage,
          venue: tmpl.venue,
          address: tmpl.address,
          startDate,
          endDate,
          capacity: tmpl.capacity || 2000,
          ticketPrice: tmpl.ticketPrice || 0,
          boothPrice: tmpl.boothPrice || 0,
          currency: 'USD',
          status: 'published',
          isInviteOnly: catName === 'Business' && i === 0, // Keep specific event invite-only for testing
          waitlistEnabled: true,
          waitlistNumber: 1285,
          invitedEmails: [],
          passDesign: tmpl.passDesign,
          organizer: organizer._id,
          remindersSent: false,
          createdAt: new Date(),
          updatedAt: new Date(),
        }

        await db.collection('events').insertOne(doc)
        createdCount++
        console.log(`  + Created event: "${doc.title}" for category "${catName}"`)
      }
    }
  }

  console.log(`\nSuccessfully created ${createdCount} events across categories.`)

  // Print final distribution
  console.log('\n--- Final Distribution ---')
  for (const cat of categories) {
    const finalCount = await db.collection('events').countDocuments({ category: cat.name })
    console.log(`  ${cat.name}: ${finalCount} events`)
  }

  await mongoose.disconnect()
}

run().catch((err) => {
  console.error('Seed error:', err)
  process.exit(1)
})
