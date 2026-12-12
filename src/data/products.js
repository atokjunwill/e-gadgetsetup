export const products = [
  // Smartphones
  { id: 1, name: "Nova X Pro Smartphone", category: "Smartphones", brand: "Nova", price: 18990, oldPrice: 21990, rating: 4.7, reviews: 120, stock: 15, isNew: true, description: "6.7-inch AMOLED display, 256GB storage, and a 50MP triple camera. Built for all-day battery life.", image: "/src/public/images/smartphones/smartphone-01.png" ,
    images: [
      "/src/public/images/smartphones/smartphone-01.png",
      "/src/public/images/smartphones/smartphone-01b.png",
      "/src/public/images/smartphones/smartphone-01c.png",
    ]
  },
  { id: 2, name: "Pulse S5 Lite Smartphone", category: "Smartphones", brand: "Pulse", price: 9990, oldPrice: null, rating: 4.4, reviews: 76, stock: 0, isNew: false, description: "A budget-friendly phone with a smooth 90Hz screen and a 5000mAh battery that lasts all day.", image: "/src/public/images/smartphones/smartphone-02.png" ,
    images: [
      "/src/public/images/smartphones/smartphone-02.png",
      "/src/public/images/smartphones/smartphone-02b.png",
      "/src/public/images/smartphones/smartphone-02c.png",
    ]
  },
  { id: 3, name: "Orbit Z Max Smartphone", category: "Smartphones", brand: "Orbit", price: 32990, oldPrice: 36990, rating: 4.8, reviews: 203, stock: 8, isNew: true, description: "Flagship performance with a 120Hz display, pro-grade cameras, and fast 67W charging.", image: "/src/public/images/smartphones/smartphone-03.png" ,
    images: [
      "/src/public/images/smartphones/smartphone-03.png",
      "/src/public/images/smartphones/smartphone-03b.png",
      "/src/public/images/smartphones/smartphone-03c.png",
    ]
  },

  // Laptops
  { id: 4, name: "AeroBook 14 Slim Laptop", category: "Laptops", brand: "AeroBook", price: 42990, oldPrice: 47990, rating: 4.6, reviews: 98, stock: 10, isNew: false, description: "A lightweight 14-inch laptop with 16GB RAM and a 512GB SSD. Perfect for work and study.", image: "/src/public/images/laptops/laptop-01.png" ,
    images: [
      "/src/public/images/laptops/laptop-01.png",
      "/src/public/images/laptops/laptop-01b.png",
      "/src/public/images/laptops/laptop-01c.png",
    ]
  },
  { id: 5, name: "Titan 15 Gaming Laptop", category: "Laptops", brand: "Titan", price: 68990, oldPrice: null, rating: 4.8, reviews: 154, stock: 5, isNew: true, description: "15.6-inch 144Hz display with a dedicated GPU and RGB keyboard for serious gaming.", image: "/src/public/images/laptops/laptop-02.png" ,
    images: [
      "/src/public/images/laptops/laptop-02.png",
      "/src/public/images/laptops/laptop-02b.png",
      "/src/public/images/laptops/laptop-02c.png",
    ]
  },
  { id: 6, name: "Flow Air 13 Ultrabook", category: "Laptops", brand: "Flow", price: 34990, oldPrice: 38990, rating: 4.5, reviews: 67, stock: 12, isNew: false, description: "Ultra-thin 13-inch ultrabook with a sharp display and up to 14 hours of battery life.", image: "/src/public/images/laptops/laptop-03.png" ,
    images: [
      "/src/public/images/laptops/laptop-03.png",
      "/src/public/images/laptops/laptop-03b.png",
      "/src/public/images/laptops/laptop-03c.png",
    ]
  },
  // Smartwatches
  { id: 7, name: "PulseFit Watch 2", category: "Smartwatches", brand: "PulseFit", price: 3990, oldPrice: 4990, rating: 4.5, reviews: 88, stock: 25, isNew: true, description: "Tracks heart rate, sleep, and steps with a bright AMOLED screen and 7-day battery.", image: "/src/public/images/smartwatches/smartwatch-01.png" ,
    images: [
      "/src/public/images/smartwatches/smartwatch-01.png",
      "/src/public/images/smartwatches/smartwatch-01b.png",
      "/src/public/images/smartwatches/smartwatch-01c.png",
    ]
  },
  { id: 8, name: "Chrono Active Pro Watch", category: "Smartwatches", brand: "Chrono", price: 6490, oldPrice: null, rating: 4.6, reviews: 61, stock: 14, isNew: false, description: "GPS sports watch with 5ATM water resistance and over 100 workout modes.", image: "/src/public/images/smartwatches/smartwatch-02.png" ,
    images: [
      "/src/public/images/smartwatches/smartwatch-02.png",
      "/src/public/images/smartwatches/smartwatch-02b.png",
      "/src/public/images/smartwatches/smartwatch-02c.png",
    ]
  },

  // Headphones
  { id: 9, name: "AeroBeat Wireless Earbuds", category: "Headphones", brand: "AeroBeat", price: 2490, oldPrice: null, rating: 4.5, reviews: 85, stock: 30, isNew: false, description: "True wireless earbuds with clear sound, low-latency mode, and a 24-hour charging case.", image: "/src/public/images/headphones/headphone-01.png" ,
    images: [
      "/src/public/images/headphones/headphone-01.png",
      "/src/public/images/headphones/headphone-01b.png",
      "/src/public/images/headphones/headphone-01c.png",
    ]
  },
  { id: 10, name: "Studio Pro ANC Headphones", category: "Headphones", brand: "Studio", price: 5990, oldPrice: 6990, rating: 4.7, reviews: 142, stock: 9, isNew: true, description: "Over-ear headphones with active noise cancelling and up to 40 hours of playback.", image: "/src/public/images/headphones/headphone-02.png" ,
    images: [
      "/src/public/images/headphones/headphone-02.png",
      "/src/public/images/headphones/headphone-02b.png",
      "/src/public/images/headphones/headphone-02c.png",
    ]
  },
  { id: 11, name: "BassPods Mini Earbuds", category: "Headphones", brand: "BassPods", price: 1490, oldPrice: 1990, rating: 4.3, reviews: 54, stock: 40, isNew: false, description: "Compact earbuds with punchy bass and a comfortable, secure fit for everyday use.", image: "/src/public/images/headphones/headphone-03.png" ,
    images: [
      "/src/public/images/headphones/headphone-03.png",
      "/src/public/images/headphones/headphone-03b.png",
      "/src/public/images/headphones/headphone-03c.png",
    ]
  },

  // Speakers
  { id: 12, name: "Boom Mini Bluetooth Speaker", category: "Speakers", brand: "Boom", price: 1990, oldPrice: 2490, rating: 4.4, reviews: 72, stock: 18, isNew: false, description: "Pocket-sized Bluetooth speaker with big sound and a splash-proof body.", image: "/src/public/images/speakers/speaker-01.png" ,
    images: [
      "/src/public/images/speakers/speaker-01.png",
      "/src/public/images/speakers/speaker-01b.png",
      "/src/public/images/speakers/speaker-01c.png",
    ]
  },
  { id: 13, name: "SoundCube Pro Speaker", category: "Speakers", brand: "SoundCube", price: 4590, oldPrice: null, rating: 4.6, reviews: 49, stock: 0, isNew: false, description: "Powerful 360-degree speaker with deep bass and 12 hours of battery life.", image: "/src/public/images/speakers/speaker-02.png" ,
    images: [
      "/src/public/images/speakers/speaker-02.png",
      "/src/public/images/speakers/speaker-02b.png",
      "/src/public/images/speakers/speaker-02c.png",
    ]
  },

  // Gaming
  { id: 14, name: "Strike RGB Mechanical Keyboard", category: "Gaming", brand: "Strike", price: 3290, oldPrice: 3990, rating: 4.7, reviews: 131, stock: 20, isNew: true, description: "Hot-swappable mechanical keyboard with customizable RGB lighting and fast-response switches.", image: "/src/public/images/gaming/gaming-01.png" ,
    images: [
      "/src/public/images/gaming/gaming-01.png",
      "/src/public/images/gaming/gaming-01b.png",
      "/src/public/images/gaming/gaming-01c.png",
    ]
  },
  { id: 15, name: "Viper Pro Gaming Mouse", category: "Gaming", brand: "Viper", price: 1790, oldPrice: null, rating: 4.5, reviews: 96, stock: 22, isNew: false, description: "Lightweight gaming mouse with a 16000 DPI sensor and programmable buttons.", image: "/src/public/images/gaming/gaming-02.png" ,
    images: [
      "/src/public/images/gaming/gaming-02.png",
      "/src/public/images/gaming/gaming-02b.png",
      "/src/public/images/gaming/gaming-02c.png",
    ]
  },
  { id: 16, name: "Nitro Wireless Controller", category: "Gaming", brand: "Nitro", price: 2190, oldPrice: 2590, rating: 4.6, reviews: 84, stock: 16, isNew: false, description: "Ergonomic wireless controller with responsive triggers and a 20-hour battery.", image: "/src/public/images/gaming/gaming-03.png" ,
    images: [
      "/src/public/images/gaming/gaming-03.png",
      "/src/public/images/gaming/gaming-03b.png",
      "/src/public/images/gaming/gaming-03c.png",
    ]
  },

  // Cameras
  { id: 17, name: "Frame M10 Mirrorless Camera", category: "Cameras", brand: "Frame", price: 38990, oldPrice: 42990, rating: 4.8, reviews: 57, stock: 4, isNew: true, description: "24MP mirrorless camera with 4K video, fast autofocus, and interchangeable lenses.", image: "/src/public/images/cameras/camera-01.png" ,
    images: [
      "/src/public/images/cameras/camera-01.png",
      "/src/public/images/cameras/camera-01b.png",
      "/src/public/images/cameras/camera-01c.png",
    ]
  },
  { id: 18, name: "TrailCam 4K Action Camera", category: "Cameras", brand: "TrailCam", price: 5490, oldPrice: null, rating: 4.4, reviews: 63, stock: 11, isNew: false, description: "Rugged 4K action camera with image stabilization and waterproof housing.", image: "/src/public/images/cameras/camera-02.png" ,
     images: [
      "/src/public/images/cameras/camera-02.png",
      "/src/public/images/cameras/camera-02b.png",
      "/src/public/images/cameras/camera-02c.png",
    ]
  },

  // Chargers 
  { id: 19, name: "VoltMax 20000mAh Power Bank", category: "Chargers", brand: "VoltMax", price: 1690, oldPrice: 1990, rating: 4.5, reviews: 110, stock: 35, isNew: false, description: "High-capacity power bank with fast charging and dual USB ports. Charges most phones 4 times.", image: "/src/public/images/chargers/charger-01.png" ,
     images: [
      "/src/public/images/chargers/charger-01.png",
      "/src/public/images/chargers/charger-01b.png",
      "/src/public/images/chargers/charger-01c.png",
    ]
  },
  { id: 20, name: "ChargePad 15W Wireless Charger", category: "Chargers", brand: "ChargePad", price: 990, oldPrice: null, rating: 4.3, reviews: 45, stock: 28, isNew: false, description: "Slim 15W wireless charging pad that works with most Qi-enabled phones and earbuds.", image: "/src/public/images/chargers/charger-02.png" ,
    images: [
      "/src/public/images/chargers/charger-02.png",
      "/src/public/images/chargers/charger-02b.png",
      "/src/public/images/chargers/charger-02c.png",
    ]
  },

  // Tablets
  { id: 21, name: "SlateTab 11 Tablet", category: "Tablets", brand: "SlateTab", price: 14990, oldPrice: 16990, rating: 4.5, reviews: 69, stock: 13, isNew: true, description: "11-inch tablet with a crisp display, quad speakers, and 128GB of storage.", image: "/src/public/images/tablets/tablet-01.png" ,
    images: [
      "/src/public/images/tablets/tablet-01.png",
      "/src/public/images/tablets/tablet-01b.png",
      "/src/public/images/tablets/tablet-01c.png",
    ]
  },
  { id: 22, name: "ScribePad Pro with Stylus", category: "Tablets", brand: "ScribePad", price: 22990, oldPrice: null, rating: 4.7, reviews: 52, stock: 7, isNew: false, description: "Pro tablet with a pressure-sensitive stylus, ideal for note-taking and digital art.", image: "/src/public/images/tablets/tablet-02.png" ,
    images: [
      "/src/public/images/tablets/tablet-02.png",
      "/src/public/images/tablets/tablet-02b.png",
      "/src/public/images/tablets/tablet-02c.png",
    ]
  },

  // Smart home
  { id: 23, name: "HomeHub Smart Speaker", category: "Smart Home", brand: "HomeHub", price: 2790, oldPrice: 3290, rating: 4.4, reviews: 58, stock: 17, isNew: true, description: "Voice-controlled smart speaker that manages your lights, music, and smart devices.", image: "/src/public/images/smarthome/smarthome-01.png" ,
    images: [
      "/src/public/images/smarthome/smarthome-01.png",
      "/src/public/images/smarthome/smarthome-01b.png",
      "/src/public/images/smarthome/smarthome-01c.png",
    ]
  },
  { id: 24, name: "GlowBulb Smart RGB 4-Pack", category: "Smart Home", brand: "GlowBulb", price: 1190, oldPrice: null, rating: 4.3, reviews: 41, stock: 24, isNew: false, description: "Four Wi-Fi smart bulbs with 16 million colors, app control, and scheduling.", image: "/src/public/images/smarthome/smarthome-02.png" ,
    images: [
      "/src/public/images/smarthome/smarthome-02.png",
      "/src/public/images/smarthome/smarthome-02b.png",
      "/src/public/images/smarthome/smarthome-02c.png",
    ]
  },
]