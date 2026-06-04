/**
 * Master Mechanic's Review & Social Media Generator
 */

const REVIEW_TEMPLATES = {
    twitter: [
        (car) => `Engineer's Log: This ${car.hp}HP monster is finally ready for the streets. The ${car.type} layout combined with ${car.aspiration} is pure mechanical bliss. #CarEngineer #MechanicPride`,
        (car) => `I've seen a lot of builds, but ${car.torque}Nm of torque in a ${car.weight}kg chassis is borderline dangerous. The math says it works, my heart says it's insane. 🔧`,
        (car) => `Handling: ${car.handling}/100. ${Math.floor(car.safety/20)}/5 Star NCAP rating makes this a safe beast. 💪`,
        (car) => `Displacement check: ${car.cc}cc. The internal combustion physics here are fascinating.`,
        (car) => `Aerodynamic report: ${car.downforce}kg of downforce. This thing will stick to the ceiling if you go fast enough. Pure engineering. 🏁`,
    ],
    instagram: [
        (car) => `Master Mechanic's Edition 📸. Every bolt torqued to spec. ${car.hp}HP of precision engineering. #BuildNotBought #EngineTuning #GarageLife`,
        (car) => `It's not just about the numbers on the dyno, it's about the thermal efficiency of the ${car.material} block. Engineering at its finest. 🔧 #MechanicalEngineering`,
        (car) => `From the ${car.chassis} to the ${car.aeroRear}, every component serves a purpose. This is what peak performance looks like. 🏎️ #TrackWeapon`,
        (car) => `Respect the process. ${car.hp} horses, zero excuses. 🎯 #MechanicMindset`,
    ],
    youtube: [
        (car) => `ENGINEER REACTS: The ${car.hp}HP Build That Defies Physics!`,
        (car) => `HEAD MECHANIC'S HONEST OPINION - Is This ${car.hp}HP Build Actually Reliable?`,
        (car) => `Dyno Day Disasters: This ${car.hp}HP Beast Almost Ripped The Straps Off!`,
        (car) => `The Science of Speed: Analyzing the ${car.downforce}kg Aero on this ${car.hp}HP Monster`,
        (car) => `Why Every Mechanic Needs To See This ${car.cc}cc Engineering Masterpiece`,
    ],
    article: [
        (car) => ({
            title: `The Mechanic's Manifesto: Engineering the ${car.hp}HP Benchmark`,
            excerpt: `We sat down with the lead mechanic to discuss the ${car.torque}Nm torque curve and why the ${car.material} block was the only choice for this extreme build.`,
            author: `Head Engineer's Journal`,
            date: `Today`
        }),
        (car) => ({
            title: `Precision Under Pressure: The ${car.cc}cc Deep Dive`,
            excerpt: `Analyzing the volumetric efficiency and valvetrain harmonics of this ${car.hp}HP build. A true masterclass in modern engine design.`,
            author: `Professional Tuner Weekly`,
            date: `Yesterday`
        }),
        (car) => ({
            title: `Aero Physics 101: Keeping ${car.hp}HP on the Tarmac`,
            excerpt: `A technical look at how ${car.downforce}kg of downforce interacts with the ${car.chassis} chassis at 300+ KM/H.`,
            author: `Applied Automotive Engineering`,
            date: `3 days ago`
        }),
    ],
    forum: [
        (car) => ({
            author: `Garage Veteran`,
            avatar: `🛠️`,
            content: `I've been a mechanic for 30 years and that ${car.hp}HP curve is one of the cleanest I've seen. The ${car.material} block should handle the ${car.torque}Nm without cracking, but I'd keep an eye on those temps!`,
            replies: Math.floor(Math.random() * 150) + 50,
            upvotes: Math.floor(Math.random() * 2000) + 500
        }),
        (car) => ({
            author: `Tuning Master`,
            avatar: `💻`,
            content: `The injection timing on this ${car.cc}cc build is probably a nightmare to tune, but the results speak for themselves. ${car.hp}HP is no joke!`,
            replies: Math.floor(Math.random() * 80) + 20,
            upvotes: Math.floor(Math.random() * 1500) + 300
        }),
        (car) => ({
            author: `Track Day Regular`,
            avatar: `🏎️`,
            content: `Ran into this build at the track. The ${car.aeroRear} looks even crazier in person. That ${car.handling}/100 handling score isn't just for show—it's a scalpel!`,
            replies: Math.floor(Math.random() * 120) + 30,
            upvotes: Math.floor(Math.random() * 1800) + 400
        }),
    ]
};

class ReviewGenerator {
    static generateAllReviews(carData) {
        const car = {
            ...carData.config.results,
            ...carData.config.engine,
            name: carData.name
        };
        
        return {
            twitter: this.generateTwitterReviews(car),
            instagram: this.generateInstagramReviews(car),
            youtube: this.generateYouTubeReviews(car),
            forum: this.generateForumReviews(car),
            article: this.generateArticles(car),
            overallRating: this.calculateRating(car),
            viralScore: this.calculateViralScore(car)
        };
    }

    static generateTwitterReviews(car) {
        const reviews = [];
        const count = 3;
        for (let i = 0; i < count; i++) {
            const template = REVIEW_TEMPLATES.twitter[Math.floor(Math.random() * REVIEW_TEMPLATES.twitter.length)];
            reviews.push({
                platform: 'twitter',
                author: this.generateAuthor(),
                avatar: this.getTwitterAvatar(),
                content: template(car),
                likes: Math.floor(Math.random() * 5000) + 500,
                retweets: Math.floor(Math.random() * 2000) + 200,
                replies: Math.floor(Math.random() * 1000) + 100,
                timestamp: '2m'
            });
        }
        return reviews;
    }

    static generateInstagramReviews(car) {
        const reviews = [];
        for (let i = 0; i < 2; i++) {
            const template = REVIEW_TEMPLATES.instagram[Math.floor(Math.random() * REVIEW_TEMPLATES.instagram.length)];
            reviews.push({
                author: this.generateAuthor(),
                avatar: '👤',
                content: template(car),
                likes: Math.floor(Math.random() * 15000) + 1000,
                comments: Math.floor(Math.random() * 3000) + 200,
                timestamp: '1h',
                imageTheme: car.hp > 1000 ? 'fire-theme' : 'clean-theme'
            });
        }
        return reviews;
    }

    static generateYouTubeReviews(car) {
        const reviews = [];
        for (let i = 0; i < 2; i++) {
            const template = REVIEW_TEMPLATES.youtube[Math.floor(Math.random() * REVIEW_TEMPLATES.youtube.length)];
            reviews.push({
                title: template(car),
                author: this.generateYouTubeChannel(),
                views: Math.floor(Math.random() * 500000) + 10000,
                timestamp: '3 hours ago',
                thumbnail: '🎬'
            });
        }
        return reviews;
    }

    static generateForumReviews(car) {
        const reviews = [];
        for (let i = 0; i < 2; i++) {
            const template = REVIEW_TEMPLATES.forum[Math.floor(Math.random() * REVIEW_TEMPLATES.forum.length)];
            reviews.push(template(car));
        }
        return reviews;
    }

    static generateArticles(car) {
        const reviews = [];
        for (let i = 0; i < 2; i++) {
            const template = REVIEW_TEMPLATES.article[Math.floor(Math.random() * REVIEW_TEMPLATES.article.length)];
            reviews.push(template(car));
        }
        return reviews;
    }

    static calculateRating(car) {
        let rating = 3.0;
        if (car.hp > 1000) rating += 0.5;
        if (car.handling > 80) rating += 0.5;
        if (car.reliability > 80) rating += 0.5;
        if (car.reliability < 40) rating -= 1.0;
        return Math.max(1, Math.min(5, rating));
    }

    static calculateViralScore(car) {
        let score = 50;
        score += (car.hp / 200);
        if (car.reliability < 30) score += 20; // Bad reliability goes viral
        return Math.min(100, Math.round(score));
    }

    static generateAuthor() {
        const names = ['GearHead', 'TurboJoe', 'Alex_Tuned', 'MechanicX', 'DriftKing', 'AutoExpert', 'SpeedSeeker'];
        return names[Math.floor(Math.random() * names.length)] + Math.floor(Math.random() * 99);
    }

    static getTwitterAvatar() {
        return '👤';
    }

    static generateYouTubeChannel() {
        const channels = ['AutoFocus', 'TheEngineGuy', 'TrackDayLive', 'EngineeringExplained_Fan', 'MainStreetGarage'];
        return channels[Math.floor(Math.random() * channels.length)];
    }
}

window.ReviewGenerator = ReviewGenerator;
